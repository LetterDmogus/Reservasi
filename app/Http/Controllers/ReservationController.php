<?php

namespace App\Http\Controllers;

use App\Models\Reservation;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReservationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        return Inertia::render('admin/reservation/index', [
            'reservations' => Reservation::with('user')
                ->when($request->search, function ($query, $search) {
                    $query->where(function ($q) use ($search) {
                        $q->where('code', 'like', '%' . $search . '%')
                            ->orWhere('description', 'like', '%' . $search . '%');
                    });
                })
                ->when($request->user_id, function ($query) use ($request) {
                    $query->where('user_id', $request->user_id);
                })
                ->latest()
                ->paginate(5)
                ->withQueryString(),
            'users' => User::all(),
            'filters' => $request->only(['search', 'user_id']),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('admin/reservation/create', [
            'users' => User::all(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'user_id' => 'required',
            'reservation_code' => 'required',
            'status' => 'required',
            'expired_at' => 'required',
            'deposit_amount' => 'required',
        ]);
        $reservation = Reservation::create([
            'user_id' => $request->user_id,
            'reservation_code' => $request->reservation_code,
            'status' => $request->status,
            'expired_at' => $request->expired_at,
            'deposit_amount' => $request->deposit_amount,
        ]);

        return redirect()->back()->with('success', 'Reservation created successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show(Reservation $reservation)
    {
        return Inertia::render('admin/reservation/show', [
            'reservation' => $reservation,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Reservation $reservation)
    {
        return Inertia::render('admin/reservation/edit', [
            'reservation' => $reservation,
            'users' => User::all(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Reservation $reservation)
    {
        $request->validate([
            'user_id' => 'required',
            'reservation_code' => 'required',
            'status' => 'required',
            'expired_at' => 'required',
            'deposit_amount' => 'required',
        ]);
        $reservation->update([
            'user_id' => $request->user_id,
            'reservation_code' => $request->reservation_code,
            'status' => $request->status,
            'expired_at' => $request->expired_at,
            'deposit_amount' => $request->deposit_amount,
        ]);

        return redirect()->back()->with('success', 'Reservation updated successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Reservation $reservation)
    {
        $reservation->delete();

        return redirect()->back()->with('success', 'Reservation deleted successfully');
    }
}
