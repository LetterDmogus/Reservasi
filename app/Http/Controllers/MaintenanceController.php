<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Symfony\Component\Process\Process;
use Symfony\Component\HttpFoundation\StreamedResponse;

class MaintenanceController extends Controller
{
    private $backupPath = 'backups';

    public function index()
    {
        $backupFiles = [];

        if (Storage::exists($this->backupPath)) {
            $files = Storage::files($this->backupPath);
            foreach ($files as $file) {
                $backupFiles[] = [
                    'filename' => basename($file),
                    'size' => $this->formatBytes(Storage::size($file)),
                    'created_at' => date('Y-m-d H:i:s', Storage::lastModified($file)),
                ];
            }
        }

        // Sort by created_at descending
        usort($backupFiles, function ($a, $b) {
            return strcmp($b['created_at'], $a['created_at']);
        });

        return Inertia::render('maintenance/index', [
            'backups' => $backupFiles,
        ]);
    }

    public function runBackup(Request $request)
    {
        $binary = 'C:\\laragon\\bin\\mysql\\mysql-8.4.3-winx64\\bin\\mysqldump.exe';
        $filename = 'backup_' . time() . '.sql';
        $outputPath = storage_path('app\\private\\backups\\' . $filename);
        $db = "db_reservasi";
        $user = "root";
        $pass = "";
        $passwordPart = !empty($pass) ? "-p$pass" : "";
        $command = "\"$binary\" -h 127.0.0.1 -u $user $passwordPart $db > " . escapeshellarg($outputPath) . " 2>&1";
        $output = shell_exec($command);
        if (file_exists($outputPath) && filesize($outputPath) > 0) {
            return back()->with('success', "Backup created! Saved to storage/app/backups/$filename");
        }
        return back()->with('error', "Failed. System says: " . ($output ?: "Unknown Error"));
    }

    public function downloadBackup($filename)
    {
        $path = $this->backupPath . '/' . $filename;

        if (!Storage::exists($path)) {
            abort(404);
        }

        return Storage::download($path);
    }

    public function deleteBackup($filename)
    {
        $path = $this->backupPath . '/' . $filename;

        if (Storage::exists($path)) {
            Storage::delete($path);
            return back()->with('success', 'Backup deleted successfully.');
        }

        return back()->with('error', 'Backup file not found.');
    }

    public function exportUsers()
    {
        $fileName = 'users_export_' . date('Y-m-d_H-i-s') . '.csv';
        $users = \App\Models\User::with(['role', 'trustLevel'])->get();

        $headers = array(
            "Content-type" => "text/csv",
            "Content-Disposition" => "attachment; filename=$fileName",
            "Pragma" => "no-cache",
            "Cache-Control" => "must-revalidate, post-check=0, pre-check=0",
            "Expires" => "0"
        );

        $columns = array('Name', 'Email', 'Role ID', 'Email Verified At', 'Balance', 'Trust Point', 'Trust Level', 'Max Borrow Limit');

        $callback = function () use ($users, $columns) {
            $file = fopen('php://output', 'w');
            fputcsv($file, $columns);

            foreach ($users as $user) {
                $row['Name'] = $user->name;
                $row['Email'] = $user->email;
                $row['Role ID'] = $user->role_id;
                $row['Email Verified At'] = $user->email_verified_at;
                $row['Balance'] = $user->balance;
                $row['Trust Point'] = $user->trustLevel->trust_point ?? 0;
                $row['Trust Level'] = $user->trustLevel->trust_level ?? 'Bronze';
                $row['Max Borrow Limit'] = $user->trustLevel->max_borrow_limit ?? 1;

                fputcsv($file, array(
                    $row['Name'],
                    $row['Email'],
                    $row['Role ID'],
                    $row['Email Verified At'],
                    $row['Balance'],
                    $row['Trust Point'],
                    $row['Trust Level'],
                    $row['Max Borrow Limit']
                ));
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    public function importUsers(Request $request)
    {
        $request->validate([
            'file' => 'required|mimes:csv,txt'
        ]);

        $file = $request->file('file');
        $handle = fopen($file->getRealPath(), "r");
        $header = fgetcsv($handle);

        $successCount = 0;
        $errorCount = 0;

        while (($row = fgetcsv($handle)) !== FALSE) {
            try {
                $data = array_combine($header, $row);

                $user = \App\Models\User::updateOrCreate(
                    ['email' => $data['Email']],
                    [
                        'name' => $data['Name'],
                        'role_id' => $data['Role ID'],
                        'email_verified_at' => $data['Email Verified At'] ?: now(),
                        'balance' => $data['Balance'] ?? 0,
                        'password' => $data['Password'] ?? bcrypt('password'), // Use existing or default
                    ]
                );

                \App\Models\TrustLevel::updateOrCreate(
                    ['user_id' => $user->id],
                    [
                        'trust_point' => $data['Trust Point'] ?? 0,
                        'trust_level' => $data['Trust Level'] ?? 'Bronze',
                        'max_borrow_limit' => $data['Max Borrow Limit'] ?? 1,
                    ]
                );

                $successCount++;
            } catch (\Exception $e) {
                $errorCount++;
            }
        }

        fclose($handle);

        return back()->with('success', "Import completed. Success: $successCount, Errors: $errorCount");
    }

    public function resetSystem(Request $request)
    {
        try {
            // Provided logic from paper.md
            Artisan::call('cache:clear');
            Artisan::call('migrate:fresh', ['--force' => true, '--seed' => true]);

            return back()->with('success', 'System has been reset to default successfully.');
        } catch (\Exception $e) {
            return back()->with('error', 'Reset failed: ' . $e->getMessage());
        }
    }

    private function formatBytes($bytes, $precision = 2)
    {
        $units = ['B', 'KB', 'MB', 'GB', 'TB'];
        $bytes = max($bytes, 0);
        $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
        $pow = min($pow, count($units) - 1);
        $bytes /= (1 << (10 * $pow));
        return round($bytes, $precision) . ' ' . $units[$pow];
    }
}
