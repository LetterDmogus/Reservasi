<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Models\User;
use App\Models\Reservation;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TransactionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        return Inertia::render('admin/transaction/index', [
            'transactions' => Transaction::with(['user', 'reservation'])->latest()
                ->when($request->search, function ($query, $search) {
                    $query->whereHas('user', function ($q) use ($search) {
                        $q->where('name', 'like', '%' . $search . '%');
                    })
                        ->orWhere('desc', 'like', '%' . $search . '%')
                        ->orWhere('type', 'like', '%' . $search . '%')
                        ->orWhere('status', 'like', '%' . $search . '%');
                })
                ->paginate(10)
                ->withQueryString(),
            'users' => User::all(),
            'reservations' => Reservation::all(),
            'filters' => $request->only(['search']),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'reservation_id' => 'nullable|exists:reservations,id',
            'date' => 'required|date',
            'desc' => 'required|string|max:255',
            'type' => 'required|in:debit,kredit',
            'amount' => 'required|numeric|min:0',
            'status' => 'required|string|max:50',
        ]);

        Transaction::create($validated);

        return redirect()->back()->with('success', 'Transaction created successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Transaction $transaction)
    {
        $transaction->delete();

        return redirect()->back()->with('success', 'Transaction moved to trash.');
    }
}
