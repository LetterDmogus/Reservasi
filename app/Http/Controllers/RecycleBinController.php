<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Illuminate\Database\Eloquent\Model;

class RecycleBinController extends Controller
{
    protected function getModelClass($resource)
    {
        $modelName = Str::studly(Str::singular($resource));
        $modelClass = "App\\Models\\{$modelName}";

        if (!class_exists($modelClass)) {
            abort(404, "Model for resource {$resource} not found.");
        }

        return $modelClass;
    }

    public function index(Request $request, $resource)
    {
        $modelClass = $this->getModelClass($resource);

        $query = $modelClass::onlyTrashed();

        if ($resource === 'asset-unit') {
            $query->with('assetType');
        } elseif ($resource === 'asset-type') {
            $query->with('category');
        } elseif ($resource === 'reservation-detail') {
            $query->with(['reservation', 'assetUnit']);
        } elseif ($resource === 'transaction') {
            $query->with(['user', 'reservation']);
        }

        if ($request->has('search')) {
            // Basic search implementation - customization might be needed per model
            // For now, we'll try to search on common fields if they exist
            $searchTerm = $request->search;
            $query->where(function ($q) use ($searchTerm, $modelClass) {
                // simple heuristic: check if 'name', 'title', 'code' exist
                // Ideally, models should define a 'searchable' scope or property
                $dummy = new $modelClass;
                if ($dummy->getConnection()->getSchemaBuilder()->hasColumn($dummy->getTable(), 'name')) {
                    $q->orWhere('name', 'like', "%{$searchTerm}%");
                }
                if ($dummy->getConnection()->getSchemaBuilder()->hasColumn($dummy->getTable(), 'title')) {
                    $q->orWhere('title', 'like', "%{$searchTerm}%");
                }
                if ($dummy->getConnection()->getSchemaBuilder()->hasColumn($dummy->getTable(), 'reservation_code')) {
                    $q->orWhere('reservation_code', 'like', "%{$searchTerm}%");
                }
                if ($dummy->getConnection()->getSchemaBuilder()->hasColumn($dummy->getTable(), 'desc')) {
                    $q->orWhere('desc', 'like', "%{$searchTerm}%");
                }
                if ($dummy->getConnection()->getSchemaBuilder()->hasColumn($dummy->getTable(), 'type')) {
                    $q->orWhere('type', 'like', "%{$searchTerm}%");
                }
            });
        }

        $items = $query->latest()->paginate(10)->withQueryString();

        return Inertia::render("admin/{$resource}/trash", [
            'items' => $items,
            'resource' => $resource,
            'filters' => $request->only(['search']),
        ]);
    }

    public function restore($resource, $id)
    {
        $modelClass = $this->getModelClass($resource);
        $item = $modelClass::onlyTrashed()->findOrFail($id);
        $item->restore();

        return redirect()->back()->with('success', 'Item restored successfully.');
    }

    public function forceDelete($resource, $id)
    {
        $modelClass = $this->getModelClass($resource);
        $item = $modelClass::onlyTrashed()->findOrFail($id);
        $item->forceDelete();

        return redirect()->back()->with('success', 'Item permanently deleted.');
    }
}
