<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Role;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Define Roles first to ensure they exist
        $roles = [
            ['id' => 1, 'name' => 'User', 'description' => 'Regular User'],
            ['id' => 2, 'name' => 'Staff', 'description' => 'Staff Member'],
            ['id' => 3, 'name' => 'Manager', 'description' => 'Manager'],
            ['id' => 4, 'name' => 'Admin', 'description' => 'Administrator'],
            ['id' => 5, 'name' => 'Super Admin', 'description' => 'Super Administrator'],
        ];

        foreach ($roles as $role) {
            Role::firstOrCreate(['id' => $role['id']], $role);
        }

        // Create 5 Verified Users with Different Roles
        $users = [
            [
                'name' => 'Regular User',
                'email' => 'user@gmail.com',
                'role_id' => 1,
            ],
            [
                'name' => 'Staff Member',
                'email' => 'staff@gmail.com',
                'role_id' => 2,
            ],
            [
                'name' => 'Manager Account',
                'email' => 'manager@gmail.com',
                'role_id' => 3,
            ],
            [
                'name' => 'Admin Account',
                'email' => 'admin@gmail.com',
                'role_id' => 4,
            ],
            [
                'name' => 'Letter (Superadmin)',
                'email' => 'letter@gmail.com',
                'role_id' => 5,
            ],
        ];

        foreach ($users as $userData) {
            User::factory()->create(array_merge($userData, [
                'password' => bcrypt('password'),
                'email_verified_at' => now(),
            ]));
        }

        // Seed Site Settings
        $this->call(SiteSettingSeeder::class);
    }
}
