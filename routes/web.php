<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use App\Http\Controllers\NoteController;
use App\Http\Controllers\CategoriesController;
use App\Http\Controllers\AssetTypesController;
use App\Http\Controllers\AssetUnitsController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\ReservationDetailController;
use App\Http\Controllers\RecycleBinController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\TrustLevelController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\ActivityLogController;
use App\Http\Controllers\ManagerReportController;

use App\Http\Controllers\DashboardController;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');



Route::get('dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::middleware('auth')->group(function () {

    // Recycle Bin Routes (Universal)
    Route::get('{resource}/trash', [RecycleBinController::class, 'index'])->name('recycle-bin.index');
    Route::post('{resource}/{id}/restore', [RecycleBinController::class, 'restore'])->name('recycle-bin.restore');
    Route::delete('{resource}/{id}/force-delete', [RecycleBinController::class, 'forceDelete'])->name('recycle-bin.force-delete');

    Route::get('users/{id}/reset-password', [UserController::class, 'resetPassword'])->name('users.reset-password');
    Route::post('users/{user}/balance', [UserController::class, 'updateBalance'])->name('users.update-balance');


    Route::resource('notes', NoteController::class);
    Route::resource('categories', CategoriesController::class);
    Route::resource('asset-types', AssetTypesController::class);
    Route::resource('asset-units', AssetUnitsController::class);
    Route::resource('reservations', ReservationController::class);
    Route::resource('reservation-details', ReservationDetailController::class);
    Route::resource('users', UserController::class);
    Route::resource('trust-levels', TrustLevelController::class);
    Route::resource('transactions', TransactionController::class);
    Route::get('activity-logs', [ActivityLogController::class, 'index'])->name('activity-logs.index');

    // User Catalog Routes
    Route::get('/catalog', [\App\Http\Controllers\UserCatalogController::class, 'index'])->name('user.catalog.index');
    Route::post('/catalog/{assetUnit}/rent', [\App\Http\Controllers\UserCatalogController::class, 'rent'])->name('user.catalog.rent');
    Route::post('/reservations/{reservation}/cancel', [\App\Http\Controllers\UserCatalogController::class, 'cancel'])->name('user.reservations.cancel');

    // Staff Reservation Routes
    Route::prefix('staff')->name('staff.')->group(function () {
        Route::get('/reservations', [\App\Http\Controllers\StaffReservationController::class, 'index'])->name('reservations.index');
        Route::post('/reservations/{reservation}/approve', [\App\Http\Controllers\StaffReservationController::class, 'approve'])->name('reservations.approve');
        Route::post('/reservations/{reservation}/reject', [\App\Http\Controllers\StaffReservationController::class, 'reject'])->name('reservations.reject');
        Route::post('/reservations/{reservation}/return', [\App\Http\Controllers\StaffReservationController::class, 'markReturned'])->name('reservations.return');
    });

    // Manager Report Routes
    Route::get('manager/reports/transactions', [ManagerReportController::class, 'index'])->name('manager.reports.transactions');
    Route::get('manager/reports/transactions/export-pdf', [ManagerReportController::class, 'exportPdf'])->name('manager.reports.transactions.export-pdf');
    Route::get('manager/reports/transactions/export-excel', [ManagerReportController::class, 'exportExcel'])->name('manager.reports.transactions.export-excel');

    // Site Settings Routes (Superadmin only - Role 5)
    Route::middleware([\App\Http\Middleware\CheckRole::class . ':5'])->group(function () {
        Route::get('site-settings', [\App\Http\Controllers\SiteSettingController::class, 'index'])->name('site-settings.index');
        Route::post('site-settings', [\App\Http\Controllers\SiteSettingController::class, 'update'])->name('site-settings.update');

        // Maintenance Routes
        Route::get('maintenance', [\App\Http\Controllers\MaintenanceController::class, 'index'])->name('maintenance.index');
        Route::post('maintenance/backup', [\App\Http\Controllers\MaintenanceController::class, 'runBackup'])->name('maintenance.backup');
        Route::get('maintenance/backup/download/{filename}', [\App\Http\Controllers\MaintenanceController::class, 'downloadBackup'])->name('maintenance.backup.download');
        Route::delete('maintenance/backup/{filename}', [\App\Http\Controllers\MaintenanceController::class, 'deleteBackup'])->name('maintenance.backup.delete');
        Route::post('maintenance/reset', [\App\Http\Controllers\MaintenanceController::class, 'resetSystem'])->name('maintenance.reset');

        // User Import/Export Routes
        Route::get('maintenance/users/export', [\App\Http\Controllers\MaintenanceController::class, 'exportUsers'])->name('maintenance.users.export');
        Route::post('maintenance/users/import', [\App\Http\Controllers\MaintenanceController::class, 'importUsers'])->name('maintenance.users.import');
    });

});

require __DIR__ . '/settings.php';
