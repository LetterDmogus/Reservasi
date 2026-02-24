<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class SiteSettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $settings = [
            ['key' => 'site_title', 'value' => 'RentalKuy', 'type' => 'string'],
            ['key' => 'site_logo', 'value' => null, 'type' => 'file'],
            ['key' => 'site_favicon', 'value' => '/favicon.ico', 'type' => 'file'],
            ['key' => 'site_contact', 'value' => '08123456789', 'type' => 'string'],
            ['key' => 'site_location', 'value' => 'Semarang, Indonesia', 'type' => 'string'],
            ['key' => 'site_font', 'value' => 'Instrument Sans', 'type' => 'font'],
            ['key' => 'site_color_primary', 'value' => '#3b82f6', 'type' => 'color'],
            ['key' => 'site_sidebar_bg', 'value' => '#ffffff', 'type' => 'color'],
            ['key' => 'site_sidebar_bg_dark', 'value' => '#0f172a', 'type' => 'color'],
        ];

        foreach ($settings as $setting) {
            \App\Models\SiteSetting::updateOrCreate(['key' => $setting['key']], $setting);
        }
    }
}
