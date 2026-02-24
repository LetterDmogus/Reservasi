<?php

namespace App\Http\Controllers;

use App\Models\AssetType;
use App\Models\Category;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AssetTypesController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        return Inertia::render('admin/asset-type/index', [
            'assetTypes' => AssetType::with('category')
                ->when($request->search, function ($query, $search) {
                    $query->where(function ($q) use ($search) {
                        $q->where('name', 'like', '%' . $search . '%')
                            ->orWhere('description', 'like', '%' . $search . '%');
                    });
                })
                ->when($request->category_id, function ($query) use ($request) {
                    $query->where('category_id', $request->category_id);
                })
                ->latest()
                ->paginate(5)
                ->withQueryString(),
            'categories' => Category::all(),
            'filters' => $request->only(['search', 'category_id']),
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
            'category_id' => 'required',
            'name' => 'required',
            'description' => 'required',
            'stock_total' => 'required',
            'stock_available' => 'required',
            'is_need_deposit' => 'required',
            'insurance_fee' => 'required',
            'price_per_day' => 'required',
        ]);

        AssetType::create([
            'category_id' => $request->category_id,
            'name' => $request->name,
            'description' => $request->description,
            'stock_total' => $request->stock_total,
            'stock_available' => $request->stock_available,
            'is_need_deposit' => $request->is_need_deposit,
            'insurance_fee' => $request->insurance_fee,
            'price_per_day' => $request->price_per_day,
        ]);

        return redirect()->back()->with('success', 'Asset type created successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show(AssetType $assetType)
    {
        return Inertia::render('admin/asset-type/show', [
            'assetType' => $assetType,
            'categories' => Category::all(),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(AssetType $assetType)
    {
        return Inertia::render('admin/asset-type/edit', [
            'assetType' => $assetType,
            'categories' => Category::all(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, AssetType $assetType)
    {
        $request->validate([
            'category_id' => 'required',
            'name' => 'required',
            'description' => 'required',
            'stock_total' => 'required',
            'stock_available' => 'required',
            'is_need_deposit' => 'required',
            'insurance_fee' => 'required',
            'price_per_day' => 'required',
        ]);

        $assetType->update([
            'category_id' => $request->category_id,
            'name' => $request->name,
            'description' => $request->description,
            'stock_total' => $request->stock_total,
            'stock_available' => $request->stock_available,
            'is_need_deposit' => $request->is_need_deposit,
            'insurance_fee' => $request->insurance_fee,
            'price_per_day' => $request->price_per_day,
        ]);

        return redirect()->back()->with('success', 'Asset type updated successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(AssetType $assetType)
    {
        $assetType->delete();

        return redirect()->back()->with('success', 'Asset type deleted successfully');
    }
}
