<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\AssetUnit;
use App\Models\AssetType;
use App\Models\Category;
use App\Models\Reservation;
use App\Models\ReservationDetail;
use App\Models\User;
use App\Models\Transaction;
use Illuminate\Support\Str;
use DB;

class UserCatalogController extends Controller
{
    public function index(Request $request)
    {
        $query = AssetUnit::with(['assetType.category']);

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('serial_number', 'like', "%{$search}%")
                    ->orWhere('desc', 'like', "%{$search}%")
                    ->orWhereHas('assetType', function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('category_id')) {
            $query->whereHas('assetType', function ($q) use ($request) {
                $q->where('category_id', $request->category_id);
            });
        }

        if ($request->filled('asset_type_id')) {
            $query->where('asset_type_id', $request->asset_type_id);
        }

        $assetUnits = $query->paginate(12)->withQueryString();

        $categories = Category::all();
        $assetTypes = AssetType::all();

        return Inertia::render('user/catalog/index', [
            'assetUnits' => $assetUnits,
            'categories' => $categories,
            'assetTypes' => $assetTypes,
            'filters' => $request->only(['search', 'category_id', 'asset_type_id'])
        ]);
    }

    public function rent(Request $request, AssetUnit $assetUnit)
    {
        $request->validate([
            'start_date' => 'required|date|after_or_equal:today',
            'end_date' => 'required|date|after:start_date',
            'reason' => 'required|string',
        ]);

        $user = $request->user();

        // 1. Trust Level Check
        $trustLevel = \App\Models\TrustLevel::where('user_id', $user->id)->first();
        $maxLimit = $trustLevel ? $trustLevel->max_borrow_limit : 1; // Default to 1 if not set

        $activeReservationsCount = Reservation::where('user_id', $user->id)
            ->whereIn('status', ['pending', 'active'])
            ->count();

        if ($activeReservationsCount >= $maxLimit) {
            return back()->with('error', "You have reached your maximum borrowing limit ({$maxLimit}). Please return or settle current reservations first.");
        }

        // 2. Check if item is available
        if ($assetUnit->status !== 'active') {
            return back()->with('error', 'Item is not available for rent currently.');
        }

        // 3. Dummy Payment Logic
        $startDate = \Carbon\Carbon::parse($request->start_date);
        $endDate = \Carbon\Carbon::parse($request->end_date);
        $days = $startDate->diffInDays($endDate) ?: 1; // Minimum 1 day

        $assetType = $assetUnit->assetType;
        $totalPrice = ($days * $assetType->price_per_day);

        if ($assetType->is_need_deposit) {
            $totalPrice += $assetType->insurance_fee + $assetType->price_per_day * 0.5; // Custom logic for deposit
        }

        if ($user->balance < $totalPrice) {
            return back()->with('error', 'Insufficient balance. You need ' . number_format($totalPrice, 2) . ' to rent this item.');
        }

        // Output dummy money
        $user->balance -= $totalPrice;
        $user->save();

        // Target superadmin account
        $superAdmin = User::where('role_id', 5)->first();
        if ($superAdmin) {
            $superAdmin->balance += $totalPrice;
            $superAdmin->save();
        }

        // --- Start Transaction Logging ---
        Transaction::create([
            'reservation_id' => null, // Will update after creation or keep as is if creating later
            'user_id' => $user->id,
            'date' => now(),
            'desc' => "Rental payment for {$assetUnit->assetType->name} (SN: {$assetUnit->serial_number})",
            'type' => 'debit',
            'amount' => $totalPrice,
            'status' => 'completed',
        ]);

        if ($superAdmin) {
            Transaction::create([
                'reservation_id' => null,
                'user_id' => $superAdmin->id,
                'date' => now(),
                'desc' => "Rental income from {$user->name} for {$assetUnit->assetType->name}",
                'type' => 'kredit',
                'amount' => $totalPrice,
                'status' => 'completed',
            ]);
        }
        // --- End Transaction Logging ---

        // 4. Create Reservation
        $reservationCode = 'RES-' . strtoupper(Str::random(8));
        $reservation = Reservation::create([
            'user_id' => $user->id,
            'reservation_code' => $reservationCode,
            'status' => 'pending',
            'expired_at' => now()->addHours(24),
            'deposit_amount' => $assetType->is_need_deposit ? ($assetType->insurance_fee + $assetType->price_per_day * 0.5) : 0,
            'reason' => $request->reason,
            'created_by' => $user->id,
            'updated_by' => $user->id,
        ]);

        ReservationDetail::create([
            'reservation_id' => $reservation->id,
            'asset_unit_id' => $assetUnit->id,
            'quantity' => 1,
            'start_date' => $request->start_date,
            'end_date' => $request->end_date,
            'created_by' => $user->id,
            'updated_by' => $user->id,
        ]);

        // 5. Update Asset Unit Status
        $assetUnit->update(['status' => 'rented']);

        return redirect()->route('user.catalog.index')->with('success', 'Reservation created successfully!');
    }

    public function cancel(Reservation $reservation)
    {
        $user = Auth()->user();

        // 1. Validation: Ensure ownership and pending status
        if ($reservation->user_id !== $user->id) {
            return back()->with('error', 'Unauthorized action.');
        }

        if ($reservation->status !== 'pending') {
            return back()->with('error', 'Only pending reservations can be cancelled.');
        }

        // 2. Calculate Refund
        $totalRefundAmount = 0;

        DB::transaction(function () use ($user, $reservation, &$totalRefundAmount) {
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

            // 3. Process Refund
            // Refund User
            $user->balance += $totalRefundAmount;
            $user->save();

            // Deduct from Superadmin
            $superAdmin = User::where('role_id', 5)->first();
            if ($superAdmin) {
                $superAdmin->balance -= $totalRefundAmount;
                $superAdmin->save();
            }

            // Transaction records
            Transaction::create([
                'reservation_id' => $reservation->id,
                'user_id' => $user->id,
                'date' => now(),
                'desc' => "Refund for cancelled reservation {$reservation->reservation_code} (" . $reservation->reservationDetails->count() . " items)",
                'type' => 'kredit',
                'amount' => $totalRefundAmount,
                'status' => 'completed',
            ]);

            if ($superAdmin) {
                Transaction::create([
                    'reservation_id' => $reservation->id,
                    'user_id' => $superAdmin->id,
                    'date' => now(),
                    'desc' => "Refund to {$user->name} for cancelled reservation {$reservation->reservation_code}",
                    'type' => 'debit',
                    'amount' => $totalRefundAmount,
                    'status' => 'completed',
                ]);
            }

            // Update Statuses
            $reservation->update(['status' => 'cancelled']);
        });

        return back()->with('success', 'Reservation cancelled and funds refunded.');
    }
}
