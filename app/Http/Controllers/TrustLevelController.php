<?php

namespace App\Http\Controllers;

use App\Models\TrustLevel;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TrustLevelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        return Inertia::render('admin/trust-level/index', [
            'trustLevels' => TrustLevel::with('user')->latest()
                ->when($request->search, function ($query, $search) {
                    $query->whereHas('user', function ($q) use ($search) {
                        $q->where('name', 'like', '%' . $search . '%');
                    })
                        ->orWhere('trust_level', 'like', '%' . $search . '%');
                })
                ->paginate(5)
                ->withQueryString(),
            'users' => User::all(),
            'filters' => $request->only(['search']),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'trust_point' => 'required|integer',
            'trust_level' => 'required|string',
            'max_borrow_limit' => 'required|integer',
        ]);

        TrustLevel::create($request->all());

        return redirect()->route('trust-levels.index')->with('success', 'Trust level created successfully');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, TrustLevel $trustLevel)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'trust_point' => 'required|integer',
            'trust_level' => 'required|string',
            'max_borrow_limit' => 'required|integer',
        ]);

        $trustLevel->update($request->all());

        return redirect()->route('trust-levels.index')->with('success', 'Trust level updated successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(TrustLevel $trustLevel)
    {
        $trustLevel->delete();

        return redirect()->route('trust-levels.index')->with('success', 'Trust level deleted successfully');
    }
}
