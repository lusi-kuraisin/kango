<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\Admin\StallController;
use App\Http\Controllers\Admin\StallDetailController;
use App\Http\Controllers\Admin\StoreStallController;
use App\Http\Controllers\Admin\UserAccessController;
use App\Http\Controllers\Auth\MerchantRegistrationController;
use App\Http\Controllers\DashboardRedirectController;
use App\Http\Controllers\MenuPhotoController;
use App\Http\Controllers\Mahasiswa\MenuController;
use App\Http\Controllers\Mahasiswa\OrderController as StudentOrderController;
use App\Http\Controllers\Mahasiswa\OrderHistoryController;
use App\Http\Controllers\Pedagang\OrderController as MerchantOrderController;
use App\Http\Controllers\Pedagang\RegistrationStatusController;
use App\Http\Controllers\Pedagang\RejectOrderController;
use App\Http\Controllers\Pedagang\SalesController;
use App\Http\Controllers\Pedagang\StallProfileController;
use App\Http\Controllers\Pedagang\StallMenuController;
use App\Http\Controllers\Pedagang\StallStatusController;
use App\Http\Middleware\EnsureMerchantHasActiveStall;
use App\Http\Middleware\EnsureUserHasRole;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\URL;

// Di produksi aplikasi berjalan di belakang proxy (Vercel): paksa semua tautan memakai https
if (app()->environment('production')) {
    URL::forceScheme('https');
}

Route::get('health', fn () => response()->json(['status' => 'ok']))->name('health');

// Foto menu disimpan di database (tampil tanpa login supaya bisa di-cache)
Route::get('foto-menu/{menu}', [MenuPhotoController::class, 'show'])->name('menu.photo');

Route::get('/', fn () => redirect()->route(auth()->check() ? 'dashboard' : 'login'))->name('home');

// Pendaftaran pedagang (tamu)
Route::middleware('guest')->group(function () {
    Route::get('daftar-pedagang', [MerchantRegistrationController::class, 'create'])->name('pedagang.register');
    Route::post('daftar-pedagang', [MerchantRegistrationController::class, 'store'])->name('pedagang.register.store');
});

Route::middleware('auth')->group(function () {
    // Satu pintu: arahkan ke halaman sesuai peran
    Route::get('dashboard', DashboardRedirectController::class)->name('dashboard');

    // Pengaturan akun (semua peran)
    Route::get('akun', [AccountController::class, 'show'])->name('akun');
    Route::patch('akun', [AccountController::class, 'updateProfile'])->name('akun.profile');
    Route::put('akun/password', [AccountController::class, 'updatePassword'])->name('akun.password');

    // ---------- Mahasiswa ----------
    Route::middleware(EnsureUserHasRole::class.':mahasiswa')->group(function () {
        Route::get('menu', [MenuController::class, 'index'])->name('mahasiswa.menu');
        Route::inertia('bantuan', 'mahasiswa/bantuan')->name('mahasiswa.bantuan');

        Route::get('checkout', [StudentOrderController::class, 'checkout'])->name('mahasiswa.checkout');
        Route::post('pesanan', [StudentOrderController::class, 'store'])->name('mahasiswa.pesanan.store');
        Route::get('pesanan', [OrderHistoryController::class, 'index'])->name('mahasiswa.pesanan');
        Route::get('pesanan/{order}', [StudentOrderController::class, 'show'])->name('mahasiswa.pesanan.show');
        Route::patch('pesanan/{order}/batal', [OrderHistoryController::class, 'cancel'])->name('mahasiswa.pesanan.cancel');
    });

    // ---------- Pedagang ----------
    Route::middleware(EnsureUserHasRole::class.':pedagang')->prefix('pedagang')->group(function () {
        // Boleh diakses walau gerai belum disetujui
        Route::get('status', RegistrationStatusController::class)->name('pedagang.status');

        Route::middleware(EnsureMerchantHasActiveStall::class)->group(function () {
            Route::get('pesanan', [MerchantOrderController::class, 'index'])->name('pedagang.pesanan');
            Route::patch('pesanan/{order}/status', [MerchantOrderController::class, 'advance'])->name('pedagang.pesanan.status');
            Route::patch('pesanan/{order}/tolak', RejectOrderController::class)->name('pedagang.pesanan.reject');

            Route::patch('gerai/status', StallStatusController::class)->name('pedagang.gerai.status');

            Route::get('menu', [StallMenuController::class, 'index'])->name('pedagang.menu');
            Route::get('menu/rekap', [StallMenuController::class, 'export'])->name('pedagang.menu.rekap');
            Route::post('menu', [StallMenuController::class, 'store'])->name('pedagang.menu.store');
            Route::put('menu/{menu}', [StallMenuController::class, 'update'])->name('pedagang.menu.update');
            Route::patch('menu/{menu}/aktif', [StallMenuController::class, 'toggle'])->name('pedagang.menu.toggle');
            Route::delete('menu/{menu}', [StallMenuController::class, 'destroy'])->name('pedagang.menu.destroy');

            Route::get('penjualan', [SalesController::class, 'index'])->name('pedagang.penjualan');
            Route::get('penjualan/rekap', [SalesController::class, 'export'])->name('pedagang.penjualan.rekap');

            Route::get('profil', [StallProfileController::class, 'edit'])->name('pedagang.profil');
            Route::put('profil', [StallProfileController::class, 'update'])->name('pedagang.profil.update');
        });
    });

    // ---------- Admin ----------
    Route::middleware(EnsureUserHasRole::class.':admin')->prefix('admin')->group(function () {
        Route::get('gerai', [StallController::class, 'index'])->name('admin.gerai');
        Route::post('gerai', StoreStallController::class)->name('admin.gerai.store');
        Route::get('gerai/{stall}', [StallDetailController::class, 'show'])->name('admin.gerai.show');
        Route::patch('gerai/{stall}/status', [StallDetailController::class, 'toggleStatus'])->name('admin.gerai.status');
        Route::patch('gerai/{stall}/setujui', [StallController::class, 'approve'])->name('admin.gerai.approve');
        Route::patch('gerai/{stall}/tolak', [StallController::class, 'reject'])->name('admin.gerai.reject');

        Route::get('akses', [UserAccessController::class, 'index'])->name('admin.akses');
        Route::patch('akses/{user}/peran', [UserAccessController::class, 'updateRole'])->name('admin.akses.role');
        Route::patch('akses/{user}/status', [UserAccessController::class, 'toggleStatus'])->name('admin.akses.status');
    });
});

require __DIR__.'/settings.php';
