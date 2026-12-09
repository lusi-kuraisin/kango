<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Stall;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/** Tombol "Tambah gerai": admin membuat gerai + akun pedagang yang langsung aktif. */
class StoreStallController extends Controller
{
    public function __invoke(Request $request): RedirectResponse
    {
        $request->merge([
            'email' => strtolower(trim((string) $request->input('email'))),
            'location_code' => strtoupper(trim((string) $request->input('location_code'))),
        ]);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'owner_name' => ['required', 'string', 'max:80'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6', 'max:72'],
            'location_code' => ['required', 'regex:/^[A-Z]\d{2}$/', 'unique:stalls,location_code'],
            'menu_type' => ['required', Rule::in(Stall::MENU_TYPES)],
        ], [
            'email.unique' => 'Email ini sudah terdaftar.',
            'password.min' => 'Kata sandi awal minimal 6 karakter.',
            'location_code.regex' => 'Format lokasi: satu huruf dan dua angka, contoh A03.',
            'location_code.unique' => 'Lokasi ini sudah dipakai gerai lain.',
        ]);

        DB::transaction(function () use ($data) {
            $user = new User;
            $user->forceFill([
                'name' => $data['owner_name'],
                'email' => $data['email'],
                'password' => $data['password'],
                'role' => 'pedagang',
                'is_active' => true,
                'email_verified_at' => now(),
            ])->save();

            Stall::create([
                'user_id' => $user->id,
                'name' => $data['name'],
                'owner_name' => $data['owner_name'],
                'owner_email' => $data['email'],
                'location_code' => $data['location_code'],
                'menu_type' => $data['menu_type'],
                'status' => 'aktif',
                'is_open' => true,
                'submitted_at' => now(),
            ]);
        });

        return back();
    }
}
