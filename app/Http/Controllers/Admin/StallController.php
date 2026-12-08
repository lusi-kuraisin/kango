<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Stall;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class StallController extends Controller
{
    public function index(): Response
    {
        $stalls = Stall::orderBy('id')->get();

        return Inertia::render('admin/gerai', [
            'stalls' => $stalls->map(fn (Stall $s) => [
                'id' => $s->id,
                'name' => $s->name,
                'owner_name' => $s->owner_name,
                'owner_email' => $s->owner_email,
                'location_code' => $s->location_code,
                'location' => "Kantin UNPER · {$s->location_code}",
                'menu_type' => $s->menu_type,
                'status' => $s->status,
                'submitted_at' => $s->submitted_at?->locale('id')->translatedFormat('j F Y'),
            ]),
            'stats' => [
                'total' => $stalls->count(),
                'active' => $stalls->where('status', 'aktif')->count(),
                'pending' => $stalls->where('status', 'menunggu')->count(),
            ],
        ]);
    }

    public function approve(Stall $stall): RedirectResponse
    {
        abort_unless($stall->status === 'menunggu', 422, 'Hanya pendaftaran yang menunggu yang bisa disetujui.');
        $stall->update(['status' => 'aktif', 'is_open' => true]);

        return back();
    }

    public function reject(Stall $stall): RedirectResponse
    {
        abort_unless($stall->status === 'menunggu', 422, 'Hanya pendaftaran yang menunggu yang bisa ditolak.');
        $stall->update(['status' => 'ditolak', 'is_open' => false]);

        return back();
    }
}
