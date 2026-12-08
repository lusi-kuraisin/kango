<?php

namespace App\Http\Controllers\Pedagang;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Stall;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    private const ACTIVE = ['baru', 'diproses', 'siap'];

    public function index(Request $request): Response
    {
        $stall = $this->stallFor($request);

        $today = fn () => Order::where('stall_id', $stall->id)->whereDate('created_at', today());

        $active = Order::with(['user:id,name', 'items'])
            ->where('stall_id', $stall->id)
            ->whereIn('status', self::ACTIVE)
            ->orderBy('created_at')
            ->get()
            ->map(fn (Order $o) => [
                'id' => $o->id,
                'code' => $o->code,
                'status' => $o->status,
                'customer' => $o->user->name,
                'time' => $o->created_at->format('H.i'),
                'items' => $o->items->map(fn ($i) => ['qty' => $i->qty, 'name' => $i->name])->values(),
                'note' => $o->note,
                'total' => $o->total,
                'payment' => ucfirst($o->payment_method),
            ]);

        return Inertia::render('pedagang/pesanan', [
            'stall' => [
                'name' => $stall->name,
                'location' => $stall->location_code,
                'is_open' => $stall->is_open,
            ],
            'stats' => [
                'total' => $today()->count(),
                'active' => $today()->whereIn('status', self::ACTIVE)->count(),
                'done' => $today()->where('status', 'selesai')->count(),
                'revenue' => (int) $today()->where('status', 'selesai')->sum('total'),
            ],
            'orders' => [
                'baru' => $active->where('status', 'baru')->values(),
                'diproses' => $active->where('status', 'diproses')->values(),
                'siap' => $active->where('status', 'siap')->values(),
            ],
            'today' => now()->locale('id')->translatedFormat('j M Y'),
            'updatedAt' => now()->format('H.i'),
        ]);
    }

    /** baru → diproses → siap → selesai */
    public function advance(Request $request, Order $order): RedirectResponse
    {
        $stall = $this->stallFor($request);
        abort_unless($order->stall_id === $stall->id, 403);

        $next = match ($order->status) {
            'baru' => 'diproses',
            'diproses' => 'siap',
            'siap' => 'selesai',
            default => null,
        };
        abort_if($next === null, 422, 'Status pesanan ini sudah tidak bisa diubah.');

        $stamp = ['diproses' => 'accepted_at', 'siap' => 'ready_at', 'selesai' => 'completed_at'][$next];
        $order->update(['status' => $next, $stamp => now()]);

        return back();
    }

    private function stallFor(Request $request): Stall
    {
        return Stall::where('user_id', $request->user()->id)->where('status', 'aktif')->first()
            ?? abort(403, 'Akun ini belum terhubung dengan gerai yang aktif.');
    }
}
