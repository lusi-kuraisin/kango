<?php

namespace App\Http\Controllers\Mahasiswa;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/** Daftar "Pesanan saya" + pembatalan oleh mahasiswa. */
class OrderHistoryController extends Controller
{
    public function index(Request $request): Response
    {
        $orders = Order::with(['stall', 'items'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        $summarize = fn (Order $o) => [
            'id' => $o->id,
            'code' => $o->code,
            'status' => $o->status,
            'stall' => ['name' => $o->stall->name, 'location' => $o->stall->location_code],
            'total' => $o->total,
            'summary' => $o->items->map(fn ($i) => "{$i->qty}× {$i->name}")->implode(', '),
            'date' => $o->created_at->locale('id')->translatedFormat('j M Y, H.i'),
        ];

        return Inertia::render('mahasiswa/riwayat', [
            'active' => $orders->whereIn('status', ['baru', 'diproses', 'siap'])->map($summarize)->values(),
            'history' => $orders->whereIn('status', ['selesai', 'dibatalkan'])->map($summarize)->values(),
        ]);
    }

    public function cancel(Request $request, Order $order): RedirectResponse
    {
        abort_unless($order->user_id === $request->user()->id, 403);

        if (! $order->cancel('mahasiswa', 'Dibatalkan oleh pemesan')) {
            throw ValidationException::withMessages([
                'cancel' => 'Pesanan sudah diterima pedagang, jadi tidak bisa dibatalkan lagi.',
            ]);
        }

        return back();
    }
}
