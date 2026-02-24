<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\SiteSetting;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class SiteSettingController extends Controller
{
    public function index()
    {
        return Inertia::render('site-settings/index', [
            'settings' => SiteSetting::all()->mapWithKeys(function ($setting) {
                return [
                    $setting->key => [
                        'value' => $setting->value,
                        'type' => $setting->type
                    ]
                ];
            }),
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'settings' => 'required|array',
            'settings.*' => 'required|array',
            'settings.*.value' => 'nullable',
        ]);

        foreach ($data['settings'] as $key => $settingData) {
            $setting = SiteSetting::where('key', $key)->first();
            if ($setting) {
                $value = $settingData['value'];

                // Handle file uploads
                if ($setting->type === 'file' && $request->hasFile("settings.$key.value")) {
                    if ($setting->value && Storage::disk('public')->exists($setting->value)) {
                        Storage::disk('public')->delete($setting->value);
                    }
                    $path = $request->file("settings.$key.value")->store('site', 'public');
                    $value = Storage::url($path);
                }

                $setting->update(['value' => $value]);
            }
        }

        return back()->with('success', 'Site settings updated successfully.');
    }
}
