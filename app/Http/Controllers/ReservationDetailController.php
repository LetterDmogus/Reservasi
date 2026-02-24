<?php

namespace App\Http\Controllers;

use App\Models\ReservationDetail;
use App\Models\AssetUnit;
use App\Models\Reservation;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReservationDetailController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        return Inertia::render('admin/reservation-detail/index', [
            'reservationDetails' => ReservationDetail::with('reservation', 'assetUnit')
                ->when($request->search, function ($query, $search) {
                    $query->where(function ($q) use ($search) {
                        $q->where('quantity', 'like', '%' . $search . '%')
                            ->orWhere('start_date', 'like', '%' . $search . '%')
                            ->orWhere('end_date', 'like', '%' . $search . '%')
                            ->orWhere('actual_return_date', 'like', '%' . $search . '%');
                    });
                })
                ->when($request->reservation_id, function ($query) use ($request) {
                    $query->where('reservation_id', $request->reservation_id);
                })
                ->when($request->asset_unit_id, function ($query) use ($request) {
                    $query->where('asset_unit_id', $request->asset_unit_id);
                })
                ->latest()
                ->paginate(5)
                ->withQueryString(),
            'assetUnits' => AssetUnit::all(),
            'reservations' => Reservation::all(),
            'filters' => $request->only(['search', 'reservation_id', 'asset_unit_id']),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('admin/reservation-detail/create', [
            'assetUnits' => AssetUnit::all(),
            'reservations' => Reservation::all(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'reservation_id' => 'required',
            'asset_unit_id' => 'required',
            'quantity' => 'required',
            'start_date' => 'required',
            'end_date' => 'required',
            'actual_return_date' => 'required',
        ]);
        $reservationDetail = ReservationDetail::create([
            'reservation_id' => $request->reservation_id,
            'asset_unit_id' => $request->asset_unit_id,
            'quantity' => $request->quantity,
            'start_date' => $request->start_date,
            'end_date' => $request->end_date,
            'actual_return_date' => $request->actual_return_date,
        ]);

        return redirect()->back()->with('success', 'Reservation detail created successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show(ReservationDetail $reservationDetail)
    {
        return Inertia::render('admin/reservation-detail/show', [
            'reservationDetail' => $reservationDetail,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(ReservationDetail $reservationDetail)
    {
        return Inertia::render('admin/reservation-detail/edit', [
            'reservationDetail' => $reservationDetail,
            'assetUnits' => AssetUnit::all(),
            'reservations' => Reservation::all(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, ReservationDetail $reservationDetail)
    {
        $request->validate([
            'reservation_id' => 'required',
            'asset_unit_id' => 'required',
            'quantity' => 'required',
            'start_date' => 'required',
            'end_date' => 'required',
            'actual_return_date' => 'required',
        ]);
        $reservationDetail->update([
            'reservation_id' => $request->reservation_id,
            'asset_unit_id' => $request->asset_unit_id,
            'quantity' => $request->quantity,
            'start_date' => $request->start_date,
            'end_date' => $request->end_date,
            'actual_return_date' => $request->actual_return_date,
        ]);

        return redirect()->back()->with('success', 'Reservation detail updated successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(ReservationDetail $reservationDetail)
    {
        $reservationDetail->delete();

        return redirect()->back()->with('success', 'Reservation detail deleted successfully');
    }
}
