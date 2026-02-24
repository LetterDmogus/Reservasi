

    public function runBackup(Request $request)
    {
        if (session('role') != '5')
            abort(403);
        $binary = 'C:\\laragon\\bin\\mysql\\mysql-8.4.3-winx64\\bin\\mysqldump.exe';
        $filename = 'backup_' . time() . '.sql';
        $outputPath = storage_path('app\\private\\Laravel\\' . $filename);
        $db = "db_reservasi";
        $user = "root";
        $pass ="";
        $passwordPart = !empty($pass) ? "-p$pass" : "";
        $command = "\"$binary\" -h 127.0.0.1 -u $user $passwordPart $db > " . escapeshellarg($outputPath) . " 2>&1";
        $output = shell_exec($command);
        if (file_exists($outputPath) && filesize($outputPath) > 0) {
            return back()->with('success', "Backup created! Saved to storage/app/backups/$filename");
        }
        return back()->with('error', "Failed. System says: " . ($output ?: "Unknown Error"));
    }
    public function resetSystem(Request $request)
    {
        if (session('role') != '5')
            abort(403);
        try {
            Artisan::call('cache:clear');
            Artisan::call('migrate:fresh', ['--force' => true, '--seed' => true]);
            return back()->with('success', 'System has been reset to default successfully.');
        } catch (\Exception $e) {
            return back()->with('error', 'Reset failed: ' . $e->getMessage());
        }
    }