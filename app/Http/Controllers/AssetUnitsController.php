<?php

namespace App\Http\Controllers;

use App\Models\AssetUnit;
use App\Models\AssetType;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AssetUnitsController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        return Inertia::render('admin/asset-unit/index', [
            'assetUnits' => AssetUnit::with('assetType')
                ->when($request->search, function ($query, $search) {
                    $query->where(function ($q) use ($search) {
                        $q->where('serial_number', 'like', '%' . $search . '%')
                            ->orWhere('description', 'like', '%' . $search . '%')
                            ->orWhere('name', 'like', '%' . $search . '%');
                    });
                })
                ->when($request->asset_type_id, function ($query) use ($request) {
                    $query->where('asset_type_id', $request->asset_type_id);
                })
                ->latest()
                ->paginate(5)
                ->withQueryString(),
            'assetTypes' => AssetType::all(),
            'filters' => $request->only(['search', 'asset_type_id']),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {

    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required',
            'asset_type_id' => 'required',
            'serial_number' => 'required',
            'description' => 'required',
            'status' => 'required',
        ]);

        AssetUnit::create([
            'name' => $request->name,
            'asset_type_id' => $request->asset_type_id,
            'serial_number' => $request->serial_number,
            'description' => $request->description,
            'status' => $request->status,
        ]);

        return redirect()->back()->with('success', 'Asset unit created successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show(AssetUnit $assetUnit)
    {
        return Inertia::render('admin/asset-unit/show', [
            'assetUnit' => $assetUnit,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(AssetUnit $assetUnit)
    {
        return Inertia::render('admin/asset-unit/edit', [
            'assetUnit' => $assetUnit,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, AssetUnit $assetUnit)
    {
        $request->validate([
            'asset_type_id' => 'required',
            'serial_number' => 'required',
            'description' => 'required',
            'status' => 'required',
        ]);

        $assetUnit->update([
            'asset_type_id' => $request->asset_type_id,
            'serial_number' => $request->serial_number,
            'description' => $request->description,
            'status' => $request->status,
        ]);

        return redirect()->back()->with('success', 'Asset unit updated successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(AssetUnit $assetUnit)
    {
        $assetUnit->delete();
        return redirect()->back()->with('success', 'Asset unit deleted successfully');
    }
}
