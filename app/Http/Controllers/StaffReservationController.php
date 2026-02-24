<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Reservation;
use App\Models\ReservationDetail;
use App\Models\User;
use App\Models\Transaction;
use App\Models\TrustLevel;
use App\Models\AssetUnit;
use Inertia\Inertia;
use DB;

class StaffReservationController extends Controller
{
    public function index()
    {
        $pending = Reservation::with(['user', 'reservationDetails.assetUnit.assetType'])
            ->where('status', 'pending')
            ->latest()
            ->get();

        $approved = Reservation::with(['user', 'reservationDetails.assetUnit.assetType'])
            ->where('status', 'approved')
            ->latest()
            ->get();

        $completed = Reservation::with(['user', 'reservationDetails.assetUnit.assetType'])
            ->whereIn('status', ['completed', 'rejected', 'cancelled'])
            ->latest()
            ->get();

        return Inertia::render('staff/reservations/index', [
            'reservations' => [
                'pending' => $pending,
                'approved' => $approved,
                'completed' => $completed,
            ]
        ]);
    }

    public function approve(Request $request, Reservation $reservation)
    {
        $request->validate([
            'conditions' => 'required|array',
            'conditions.*' => 'required|string',
        ]);

        DB::transaction(function () use ($reservation, $request) {
            $reservation->update(['status' => 'approved']);

            foreach ($reservation->reservationDetails as $detail) {
                if (isset($request->conditions[$detail->id])) {
                    $detail->update([
                        'initial_condition' => $request->conditions[$detail->id],
                    ]);
                }
            }
        });

        return back()->with('success', 'Reservation approved for all items.');
    }

    public function reject(Request $request, Reservation $reservation)
    {
        $user = $reservation->user;
        $superAdmin = User::where('role_id', 5)->first();

        $totalRefundAmount = 0;

        DB::transaction(function () use ($reservation, $user, $superAdmin, &$totalRefundAmount) {
            foreach ($reservation->reservationDetails as $detail) {
                $assetUnit = $detail->assetUnit;
                $assetType = $assetUnit->assetType;

                $startDate = \Carbon\Carbon::parse($detail->start_date);
                $endDate = \Carbon\Carbon::parse($detail->end_date);
                $days = $startDate->diffInDays($endDate) ?: 1;

                $itemRefund = ($days * $assetType->price_per_day);
                if ($assetType->is_need_deposit) {
                    $itemRefund += $assetType->insurance_fee + $assetType->price_per_day * 0.5;
                }

                $totalRefundAmount += $itemRefund;
                $assetUnit->update(['status' => 'active']);
            }

            // Refund User
            $user->balance += $totalRefundAmount;
            $user->save();

            // Deduct from Superadmin
            if ($superAdmin) {
                $superAdmin->balance -= $totalRefundAmount;
                $superAdmin->save();
            }

            // Log User Transaction
            Transaction::create([
                'reservation_id' => $reservation->id,
                'user_id' => $user->id,
                'date' => now(),
                'desc' => "Refund for rejected reservation {$reservation->reservation_code} (" . $reservation->reservationDetails->count() . " items)",
                'type' => 'kredit',
                'amount' => $totalRefundAmount,
                'status' => 'completed',
            ]);

            // Log Superadmin Transaction
            if ($superAdmin) {
                Transaction::create([
                    'reservation_id' => $reservation->id,
                    'user_id' => $superAdmin->id,
                    'date' => now(),
                    'desc' => "Refund to {$user->name} for rejected reservation {$reservation->reservation_code}",
                    'type' => 'debit',
                    'amount' => $totalRefundAmount,
                    'status' => 'completed',
                ]);
            }

            $reservation->update(['status' => 'rejected']);
        });

        return back()->with('success', 'Reservation rejected and funds refunded to user.');
    }

    public function markReturned(Request $request, Reservation $reservation)
    {
        $request->validate([
            'items' => 'required|array',
            'items.*.return_condition' => 'required|string',
            'items.*.fine_amount' => 'nullable|numeric|min:0',
        ]);

        $user = $reservation->user;
        $superAdmin = User::where('role_id', 5)->first();
        $hasAnyFine = false;
        $totalFines = 0;
        $totalInsurance = 0;

        // Calculate totals first
        foreach ($reservation->reservationDetails as $detail) {
            $itemData = $request->items[$detail->id] ?? null;
            if ($itemData && isset($itemData['fine_amount'])) {
                $totalFines += (float) $itemData['fine_amount'];
            }
            // Insurance is a fixed cost per item per reservation
            $totalInsurance += (float) ($detail->assetUnit->assetType->insurance_fee ?? 0);
        }

        // Net Refund calculation: Deposit - Insurance - Fine
        $totalRefund = (float) $reservation->deposit_amount - $totalInsurance - $totalFines;

        // If totalRefund is negative, it means the user owes more than the deposit covered (due to high fines)
        // We must check if the user's main balance can cover this "negative refund" (the extra debt)
        if ($totalRefund < 0 && $user->balance < abs($totalRefund)) {
            $extraDebt = abs($totalRefund);
            return back()->with('error', "User has insufficient balance (Rp " . number_format($user->balance, 0, ',', '.') . ") to cover the remaining penalty of Rp " . number_format($extraDebt, 0, ',', '.') . " after exhaustng the deposit.");
        }

        DB::transaction(function () use ($reservation, $user, $superAdmin, $request, &$hasAnyFine, $totalFines, $totalRefund) {
            foreach ($reservation->reservationDetails as $detail) {
                $itemData = $request->items[$detail->id] ?? null;
                if (!$itemData)
                    continue;

                $fine = $itemData['fine_amount'] ?? 0;
                if ($fine > 0)
                    $hasAnyFine = true;

                $detail->update([
                    'return_condition' => $itemData['return_condition'],
                    'actual_return_date' => now(),
                    'fine_amount' => $fine,
                ]);

                $detail->assetUnit->update(['status' => 'active']);
            }

            $reservation->update(['status' => 'completed']);

            // Process Net Refund / Penalty
            if ($totalRefund > 0) {
                // Refund leftover deposit to user
                $user->balance += $totalRefund;
                $user->save();

                if ($superAdmin) {
                    $superAdmin->balance -= $totalRefund;
                    $superAdmin->save();
                }

                Transaction::create([
                    'reservation_id' => $reservation->id,
                    'user_id' => $user->id,
                    'date' => now(),
                    'desc' => "Security deposit refund for {$reservation->reservation_code} (After insurance & fines)",
                    'type' => 'kredit',
                    'amount' => $totalRefund,
                    'status' => 'completed',
                ]);
            } elseif ($totalRefund < 0) {
                // Deduct extra debt from user balance
                $extraPenalty = abs($totalRefund);
                $user->balance -= $extraPenalty;
                $user->save();

                if ($superAdmin) {
                    $superAdmin->balance += $extraPenalty;
                    $superAdmin->save();
                }

                Transaction::create([
                    'reservation_id' => $reservation->id,
                    'user_id' => $user->id,
                    'date' => now(),
                    'desc' => "Additional penalty payment for {$reservation->reservation_code} (Fines exceeded deposit)",
                    'type' => 'debit',
                    'amount' => $extraPenalty,
                    'status' => 'completed',
                ]);
            }

            // Trust Level Logic
            $trustLevel = TrustLevel::firstOrCreate(
                ['user_id' => $user->id],
                ['trust_point' => 0, 'trust_level' => 'Bronze', 'max_borrow_limit' => 1]
            );

            // Points logic
            if ($hasAnyFine) {
                $trustLevel->trust_point = max(0, $trustLevel->trust_point - 2);
            } else {
                $trustLevel->trust_point += 1;
            }

            // Recalculate borrow limit
            $trustLevel->max_borrow_limit = 1 + floor($trustLevel->trust_point / 5);

            // Labels
            if ($trustLevel->trust_point >= 50)
                $trustLevel->trust_level = 'Diamond';
            elseif ($trustLevel->trust_point >= 25)
                $trustLevel->trust_level = 'Gold';
            elseif ($trustLevel->trust_point >= 10)
                $trustLevel->trust_level = 'Silver';
            else
                $trustLevel->trust_level = 'Bronze';

            $trustLevel->save();
        });

        $msg = "Items marked as returned.";
        if ($totalRefund > 0)
            $msg .= " Deposit refund of Rp " . number_format($totalRefund, 0, ',', '.') . " processed.";
        elseif ($totalRefund < 0)
            $msg .= " Additional penalty of Rp " . number_format(abs($totalRefund), 0, ',', '.') . " deducted.";

        return back()->with('success', $msg . ' Trust level updated.');
    }
}
