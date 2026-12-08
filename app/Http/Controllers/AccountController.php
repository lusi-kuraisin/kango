<?php

namespace App\Http\Controllers;

use App\Concerns\PasswordValidationRules;
use App\Models\Stall;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Pengaturan akun: ubah nama dan kata sandi (untuk semua peran). */
class AccountController extends Controller
{
    use PasswordValidationRules;

    public function show(Request $request): Response
    {
        $user = $request->user();
        $stall = $user->role === 'pedagang'
            ? Stall::where('user_id', $user->id)->where('status', 'aktif')->first()
            : null;

        return Inertia::render('akun', [
            'account' => [
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'joined' => $user->created_at->locale('id')->translatedFormat('j F Y'),
            ],
            'stall' => $stall ? [
                'name' => $stall->name,
                'location' => $stall->location_code,
                'is_open' => $stall->is_open,
            ] : null,
        ]);
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:80']]);

        $user = $request->user();
        $user->forceFill(['name' => $data['name']])->save();

        if ($user->role === 'pedagang') {
            Stall::where('user_id', $user->id)->update(['owner_name' => $data['name']]);
        }

        return back();
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => $this->passwordRules(),
        ], [
            'current_password.current_password' => 'Kata sandi saat ini salah.',
        ]);

        $request->user()->forceFill(['password' => $data['password']])->save();

        return back();
    }
}
