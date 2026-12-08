<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Stall;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/** Halaman "Hak akses": peran dan status akun pengguna. */
class UserAccessController extends Controller
{
    public function index(Request $request): Response
    {
        $users = User::orderBy('id')->get();
        $stalls = Stall::whereNotNull('user_id')->pluck('name', 'user_id');

        return Inertia::render('admin/akses', [
            'users' => $users->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role,
                'is_active' => (bool) $u->is_active,
                'joined' => $u->created_at->locale('id')->translatedFormat('j M Y'),
                'stall' => $stalls[$u->id] ?? null,
                'is_self' => $u->id === $request->user()->id,
            ])->values(),
            'stats' => [
                'total' => $users->count(),
                'mahasiswa' => $users->where('role', 'mahasiswa')->count(),
                'pedagang' => $users->where('role', 'pedagang')->count(),
                'admin' => $users->where('role', 'admin')->count(),
            ],
        ]);
    }

    public function updateRole(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate([
            'role' => ['required', Rule::in(['mahasiswa', 'pedagang', 'admin'])],
        ]);

        $this->guardSelf($request, $user);

        if ($user->role === 'pedagang' && $data['role'] !== 'pedagang'
            && Stall::where('user_id', $user->id)->exists()) {
            throw ValidationException::withMessages([
                'access' => 'Akun ini memiliki gerai, jadi perannya tidak bisa diubah. Nonaktifkan akunnya jika perlu.',
            ]);
        }

        $user->forceFill(['role' => $data['role']])->save();

        return back();
    }

    public function toggleStatus(Request $request, User $user): RedirectResponse
    {
        $this->guardSelf($request, $user);

        $active = ! $user->is_active;
        $user->forceFill(['is_active' => $active])->save();

        if (! $active) {
            Stall::where('user_id', $user->id)->update(['is_open' => false]);
        }

        return back();
    }

    private function guardSelf(Request $request, User $user): void
    {
        if ($user->id === $request->user()->id) {
            throw ValidationException::withMessages([
                'access' => 'Kamu tidak bisa mengubah peran atau status akunmu sendiri.',
            ]);
        }
    }
}
