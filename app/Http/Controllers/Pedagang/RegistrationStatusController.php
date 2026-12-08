<?php

namespace App\Http\Controllers\Pedagang;

use App\Http\Controllers\Controller;
use App\Models\Stall;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Halaman untuk pedagang yang gerainya belum aktif (menunggu / ditolak / belum ada gerai). */
class RegistrationStatusController extends Controller
{
    public function __invoke(Request $request): Response|RedirectResponse
    {
        $stall = Stall::where('user_id', $request->user()->id)->latest('id')->first();

        if ($stall?->status === 'aktif') {
            return redirect()->route('pedagang.pesanan');
        }

        return Inertia::render('pedagang/status', [
            'stall' => $stall ? [
                'name' => $stall->name,
                'location' => $stall->location_code,
                'status' => $stall->status,
                'submitted_at' => $stall->submitted_at?->locale('id')->translatedFormat('j F Y'),
            ] : null,
        ]);
    }
}
