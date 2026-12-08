<?php

namespace App\Http\Middleware;

use App\Models\Stall;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Pedagang yang gerainya belum disetujui diarahkan ke halaman status pendaftaran. */
class EnsureMerchantHasActiveStall
{
    public function handle(Request $request, Closure $next): Response
    {
        $active = Stall::where('user_id', $request->user()->id)->where('status', 'aktif')->exists();

        return $active ? $next($request) : redirect()->route('pedagang.status');
    }
}
