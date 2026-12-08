<?php

namespace App\Http\Controllers\Mahasiswa;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    /** Halaman "Konfirmasi Pesanan". Keranjang dikirim lewat query: ?cart=ID:JUMLAH,ID:JUMLAH */
    public function checkout(Request $request): Response
    {
        $wanted = collect(explode(',', (string) $request->query('cart', '')))
            ->mapWithKeys(function (string $pair) {
                [$id, $qty] = array_pad(explode(':', $pair), 2, 0);

                return [(int) $id => (int) $qty];
            })
            ->filter(fn ($qty, $id) => $id > 0 && $qty > 0);

        $menus = $wanted->isEmpty()
            ? collect()
            : Menu::with('stall')
                ->whereIn('id', $wanted->keys()->all())
                ->where('is_active', true)
                ->whereHas('stall', fn ($q) => $q->where('status', 'aktif'))
                ->where('stock', '>', 0)
                ->get();

        // Satu pesanan = satu gerai
        $problem = match (true) {
            $wanted->isEmpty() => 'Keranjangmu masih kosong.',
            $menus->isEmpty() => 'Menu di keranjangmu sudah tidak tersedia atau stoknya habis.',
            $menus->pluck('stall_id')->unique()->count() > 1 => 'Satu pesanan hanya bisa untuk satu gerai. Kosongkan keranjang lalu pilih ulang.',
            $menus->contains(fn (Menu $m) => ! $m->stall->is_open) => "Gerai {$menus->first()->stall->name} sedang tutup. Coba lagi nanti.",
            default => null,
        };

        if ($problem !== null) {
            return Inertia::render('mahasiswa/checkout', [
                'stall' => null,
                'items' => [],
                'subtotal' => 0,
                'serviceFee' => 0,
                'total' => 0,
                'prep' => '',
                'problem' => $problem,
            ]);
        }

        $stall = $menus->first()->stall;

        $items = $menus->map(fn (Menu $m) => [
            'id' => $m->id,
            'name' => $m->name,
            'price' => $m->price,
            'image' => $m->image,
            'qty' => min($wanted[$m->id], $m->stock),
        ])->values();

        $subtotal = $items->sum(fn ($i) => $i['price'] * $i['qty']);
        $serviceFee = 0;

        return Inertia::render('mahasiswa/checkout', [
            'stall' => ['name' => $stall->name, 'location' => $stall->location_code, 'hours' => $stall->hours_label],
            'items' => $items,
            'subtotal' => $subtotal,
            'serviceFee' => $serviceFee,
            'total' => $subtotal + $serviceFee,
            'prep' => $menus->max('prep_min').'–'.$menus->max('prep_max').' menit',
            'problem' => null,
        ]);
    }

    /** Tombol "Buat pesanan" */
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*' => ['integer', 'min:1', 'max:99'],
            'note' => ['nullable', 'string', 'max:200'],
        ]);

        $order = DB::transaction(function () use ($request, $data) {
            $ids = array_map('intval', array_keys($data['items']));
            $menus = Menu::with('stall')->whereIn('id', $ids)->lockForUpdate()->get();

            if ($menus->count() !== count($ids)
                || $menus->contains(fn (Menu $m) => $m->stall->status !== 'aktif' || ! $m->is_active)) {
                throw ValidationException::withMessages([
                    'items' => 'Ada menu yang sudah tidak tersedia. Silakan cek ulang keranjangmu.',
                ]);
            }

            if ($menus->pluck('stall_id')->unique()->count() > 1) {
                throw ValidationException::withMessages([
                    'items' => 'Satu pesanan hanya bisa untuk satu gerai.',
                ]);
            }

            if ($menus->contains(fn (Menu $m) => ! $m->stall->is_open)) {
                throw ValidationException::withMessages([
                    'items' => 'Gerai sedang tutup, pesanan belum bisa dibuat.',
                ]);
            }

            foreach ($menus as $m) {
                if ((int) $data['items'][$m->id] > $m->stock) {
                    throw ValidationException::withMessages([
                        'items' => "Stok {$m->name} tinggal {$m->stock}.",
                    ]);
                }
            }

            $total = $menus->sum(fn (Menu $m) => $m->price * (int) $data['items'][$m->id]);
            $next = (Order::pluck('code')->map(fn ($c) => (int) substr($c, 3))->max() ?? 0) + 1;

            $order = Order::create([
                'code' => sprintf('KG-%03d', $next),
                'user_id' => $request->user()->id,
                'stall_id' => $menus->first()->stall_id,
                'status' => 'baru',
                'total' => $total,
                'payment_method' => 'tunai',
                'note' => $data['note'] ?? null,
                'prep_min' => $menus->max('prep_min'),
                'prep_max' => $menus->max('prep_max'),
            ]);

            foreach ($menus as $m) {
                $qty = (int) $data['items'][$m->id];
                $order->items()->create([
                    'menu_id' => $m->id,
                    'name' => $m->name,
                    'price' => $m->price,
                    'qty' => $qty,
                ]);
                $m->decrement('stock', $qty);
            }

            return $order;
        });

        return redirect()->route('mahasiswa.pesanan.show', $order);
    }

    /** "Pesanan saya": pesanan aktif terbaru, atau pesanan terakhir kalau tidak ada yang aktif */
    public function latest(Request $request): Response
    {
        $mine = Order::where('user_id', $request->user()->id);

        $order = (clone $mine)->whereIn('status', ['baru', 'diproses', 'siap'])->latest()->first()
            ?? $mine->latest()->first();

        return $this->render($order);
    }

    public function show(Request $request, Order $order): Response
    {
        abort_unless($order->user_id === $request->user()->id, 403);

        return $this->render($order);
    }

    private function render(?Order $order): Response
    {
        return Inertia::render('mahasiswa/pesanan', [
            'order' => $order ? $this->payload($order) : null,
        ]);
    }

    private function payload(Order $o): array
    {
        $o->loadMissing(['stall', 'items']);

        $eta = null;
        if ($o->status === 'diproses') {
            $base = $o->accepted_at ?? $o->created_at;
            $eta = $base->copy()->addMinutes($o->prep_min)->format('H.i')
                .'–'.$base->copy()->addMinutes($o->prep_max)->format('H.i');
        }

        return [
            'id' => $o->id,
            'code' => $o->code,
            'number' => substr($o->code, 3),
            'status' => $o->status,
            'stall' => ['name' => $o->stall->name, 'location' => $o->stall->location_code, 'hours' => $o->stall->hours_label],
            'items' => $o->items->map(fn ($i) => [
                'name' => $i->name, 'qty' => $i->qty, 'price' => $i->price,
            ])->values(),
            'total' => $o->total,
            'note' => $o->note,
            'paid' => $o->status === 'selesai',
            'times' => [
                'accepted' => $o->accepted_at?->format('H.i'),
                'ready' => $o->ready_at?->format('H.i'),
                'done' => $o->completed_at?->format('H.i'),
            ],
            'eta' => $eta,
            'prep' => "{$o->prep_min}–{$o->prep_max} menit",
            'cancelReason' => $o->cancel_reason,
            'cancelledBy' => $o->cancelled_by,
        ];
    }
}
