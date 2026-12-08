<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Untuk produksi: membuat SATU akun admin saja (tanpa data contoh dan tanpa password umum).
 *
 *   ADMIN_EMAIL=... ADMIN_PASSWORD=... php artisan db:seed --class=ProductionSeeder --force
 */
class ProductionSeeder extends Seeder
{
    public function run(): void
    {
        $email = strtolower(trim((string) env('ADMIN_EMAIL')));
        $password = (string) env('ADMIN_PASSWORD');

        if ($email === '' || strlen($password) < 8) {
            $this->command?->error('Isi ADMIN_EMAIL dan ADMIN_PASSWORD (minimal 8 karakter) dulu.');

            return;
        }

        $user = User::firstOrNew(['email' => $email]);
        $user->forceFill([
            'name' => (string) env('ADMIN_NAME', 'Pengelola Kantin'),
            'password' => $password,
            'role' => 'admin',
            'is_active' => true,
            'email_verified_at' => now(),
        ])->save();

        $this->command?->info("Akun admin siap: {$email}");
    }
}
