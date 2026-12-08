<?php

namespace App\Http\Controllers\Auth;

use App\Concerns\PasswordValidationRules;
use App\Http\Controllers\Controller;
use App\Models\Stall;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/** Pedagang mendaftar sendiri; gerainya berstatus "menunggu" sampai disetujui admin. */
class MerchantRegistrationController extends Controller
{
    use PasswordValidationRules;

    public function create(): Response
    {
        return Inertia::render('auth/register-pedagang');
    }

    public function store(Request $request): RedirectResponse
    {
        $request->merge([
            'email' => strtolower(trim((string) $request->input('email'))),
            'location_code' => strtoupper(trim((string) $request->input('location_code'))),
        ]);

        $data = $request->validate([
            'owner_name' => ['required', 'string', 'max:80'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => $this->passwordRules(),
            'stall_name' => ['required', 'string', 'max:80'],
            'location_code' => ['required', 'regex:/^[A-Z]\d{2}$/', 'unique:stalls,location_code'],
            'menu_type' => ['required', Rule::in(Stall::MENU_TYPES)],
        ], [
            'email.unique' => 'Email ini sudah terdaftar.',
            'location_code.regex' => 'Format lokasi: satu huruf dan dua angka, contoh A03.',
            'location_code.unique' => 'Lokasi ini sudah dipakai gerai lain.',
        ]);

        $user = DB::transaction(function () use ($data) {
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
                'name' => $data['stall_name'],
                'owner_name' => $data['owner_name'],
                'owner_email' => $data['email'],
                'location_code' => $data['location_code'],
                'menu_type' => $data['menu_type'],
                'status' => 'menunggu',
                'is_open' => false,
                'submitted_at' => now(),
            ]);

            return $user;
        });

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('pedagang.status');
    }
}
