<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Pemakaian di route: EnsureUserHasRole::class.':pedagang'
 * - Akun yang dinonaktifkan admin otomatis dikeluarkan.
 * - Kalau peran tidak cocok, pengguna dikembalikan ke dashboard miliknya sendiri.
 */
class EnsureUserHasRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if ($user && ! $user->is_active) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login');
        }

        if (! $user || ! in_array($user->role, $roles, true)) {
            return redirect()->route('dashboard');
        }

        return $next($request);
    }
}
