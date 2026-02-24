<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Reservation;
use App\Models\User;
use App\Models\ReservationDetail; // Added for staff logic
use App\Models\AssetUnit; // Added for staff logic
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    public function index(Request $request) // Added Request parameter for unit_search
    {
        $user = Auth::user();
        $roleId = $user->role_id;

        // Admin: 4, Superadmin: 5
        $isAdmin = $roleId === 4 || $roleId === 5;

        // Staff: 2
        if ($roleId === 2) {
            $pendingLoansCount = Reservation::where('status', 'pending')->count();

            $returnsTodayCount = ReservationDetail::whereDate('end_date', now())
                ->whereNull('actual_return_date')
                ->whereHas('reservation', function ($q) {
                    $q->where('status', 'approved');
                })
                ->count();

            $maintenanceCount = AssetUnit::whereIn('status', ['maintenance', 'broken'])->count();

            $recentActivities = ReservationDetail::with(['reservation.user', 'assetUnit.assetType'])
                ->whereHas('reservation', function ($q) {
                    $q->whereIn('status', ['approved', 'completed']);
                })
                ->latest()
                ->take(5)
                ->get()
                ->map(function ($detail) {
                    return [
                        'id' => $detail->id,
                        'user_name' => $detail->reservation->user->name,
                        'asset_name' => $detail->assetUnit->assetType->name,
                        'serial_number' => $detail->assetUnit->serial_number,
                        'status' => $detail->reservation->status,
                        'date' => $detail->created_at->diffForHumans(),
                    ];
                });

            $unitSearch = null;
            if ($request->has('unit_search')) {
                $unitSearch = AssetUnit::with('assetType')
                    ->where('serial_number', $request->unit_search)
                    ->orWhere('name', 'like', '%' . $request->unit_search . '%')
                    ->first();
            }

            return Inertia::render('dashboard', [
                'stats' => [
                    'pending_loans' => $pendingLoansCount,
                    'returns_today' => $returnsTodayCount,
                    'maintenance' => $maintenanceCount,
                ],
                'recentActivities' => $recentActivities,
                'unitSearchResult' => $unitSearch,
                'filters' => $request->only(['unit_search']),
            ]);
        }

        if ($isAdmin) {
            // Metrics
            $totalSales = Reservation::whereIn('status', ['approved', 'completed'])->count();
            $totalIncome = \App\Models\Transaction::where('type', 'kredit')->where('status', 'completed')->sum('amount');

            // Yesterday's Performance
            $yesterday = now()->subDay()->startOfDay();
            $dayBeforeYesterday = now()->subDays(2)->startOfDay();

            $yesterdayIncome = \App\Models\Transaction::where('type', 'kredit')
                ->where('status', 'completed')
                ->whereDate('date', $yesterday)
                ->sum('amount');

            $dayBeforeYesterdayIncome = \App\Models\Transaction::where('type', 'kredit')
                ->where('status', 'completed')
                ->whereDate('date', $dayBeforeYesterday)
                ->sum('amount');

            $incomePercentageChange = 0;
            if ($dayBeforeYesterdayIncome > 0) {
                $incomePercentageChange = (($yesterdayIncome - $dayBeforeYesterdayIncome) / $dayBeforeYesterdayIncome) * 100;
            } elseif ($yesterdayIncome > 0) {
                $incomePercentageChange = 100;
            }

            // Graph Data
            // Monthly (Current Year)
            $monthlyData = \App\Models\Transaction::select(
                \DB::raw('MONTH(date) as month'),
                \DB::raw('SUM(amount) as income'),
                \DB::raw('COUNT(DISTINCT reservation_id) as orders')
            )
                ->where('type', 'kredit')
                ->where('status', 'completed')
                ->whereYear('date', now()->year)
                ->groupBy('month')
                ->get()
                ->map(function ($item) {
                    return [
                        'label' => \Carbon\Carbon::create()->month($item->month)->format('M'),
                        'income' => (float) $item->income,
                        'orders' => (int) $item->orders
                    ];
                });

            // Daily (Last 30 Days)
            $dailyData = \App\Models\Transaction::select(
                \DB::raw('DATE(date) as day'),
                \DB::raw('SUM(amount) as income'),
                \DB::raw('COUNT(DISTINCT reservation_id) as orders')
            )
                ->where('type', 'kredit')
                ->where('status', 'completed')
                ->where('date', '>=', now()->subDays(30))
                ->groupBy('day')
                ->get()
                ->map(function ($item) {
                    return [
                        'label' => \Carbon\Carbon::parse($item->day)->format('d M'),
                        'income' => (float) $item->income,
                        'orders' => (int) $item->orders
                    ];
                });

            // Yesterday (By Hour)
            $yesterdayHourlyData = \App\Models\Transaction::select(
                \DB::raw('HOUR(date) as hour'),
                \DB::raw('SUM(amount) as income'),
                \DB::raw('COUNT(DISTINCT reservation_id) as orders')
            )
                ->where('type', 'kredit')
                ->where('status', 'completed')
                ->whereDate('date', $yesterday)
                ->groupBy('hour')
                ->get()
                ->map(function ($item) {
                    return [
                        'label' => str_pad($item->hour, 2, '0', STR_PAD_LEFT) . ':00',
                        'income' => (float) $item->income,
                        'orders' => (int) $item->orders
                    ];
                });

            return Inertia::render('dashboard', [
                'adminStats' => [
                    'total_sales' => $totalSales,
                    'total_income' => $totalIncome,
                    'yesterday_income' => $yesterdayIncome,
                    'income_change' => round($incomePercentageChange, 2),
                ],
                'graphData' => [
                    'monthly' => $monthlyData,
                    'daily' => $dailyData,
                    'yesterday' => $yesterdayHourlyData,
                ]
            ]);
        }

        // Manager: 3
        if ($roleId === 3) {
            $totalIncome = \App\Models\Transaction::where('type', 'kredit')->where('status', 'completed')->sum('amount');
            $totalOrders = Reservation::whereIn('status', ['approved', 'completed'])->count();

            // Recent Transactions for report preview
            $recentTransactions = \App\Models\Transaction::with(['reservation.user'])
                ->where('status', 'completed')
                ->latest()
                ->take(5)
                ->get()
                ->map(function ($t) {
                    return [
                        'id' => $t->id,
                        'user_name' => $t->reservation->user->name ?? 'N/A',
                        'amount' => (float) $t->amount,
                        'date' => $t->date,
                        'type' => $t->type,
                    ];
                });

            return Inertia::render('dashboard', [
                'managerStats' => [
                    'total_income' => $totalIncome,
                    'total_orders' => $totalOrders,
                ],
                'recentTransactions' => $recentTransactions,
            ]);
        }

        // User: 1
        if ($roleId === 1) {
            $allReservations = Reservation::with(['user', 'reservationDetails.assetUnit.assetType'])
                ->where('user_id', $user->id)
                ->latest()
                ->get();

            $reservations = [
                'pending' => $allReservations->where('status', 'pending')->values(),
                'approved' => $allReservations->where('status', 'approved')->values(),
                'completed' => $allReservations->where('status', 'completed')->values(),
                'rejected' => $allReservations->where('status', 'rejected')->values(),
                'cancelled' => $allReservations->where('status', 'cancelled')->values(),
            ];

            $stats = [
                'approved' => $reservations['approved']->count() + $reservations['pending']->count(),
                'late_returned' => Reservation::where('user_id', $user->id)
                    ->where('status', 'completed')
                    ->whereHas('reservationDetails', function ($query) {
                        $query->whereNotNull('actual_return_date')
                            ->whereColumn('actual_return_date', '>', 'end_date');
                    })
                    ->count(),
                'total_reservations' => $allReservations->count(),
            ];

            return Inertia::render('dashboard', [
                'reservations' => $reservations,
                'stats' => $stats,
            ]);
        }

        // Default or other roles
        return Inertia::render('dashboard');
    }
}
