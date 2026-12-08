<?php

namespace App\Http\Controllers\Pedagang;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use App\Models\MenuPhoto;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Stall;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Halaman "Menu & penjualan" milik pedagang. */
class StallMenuController extends Controller
{
    public function index(Request $request): Response
    {
        $stall = $this->stallFor($request);
        $menus = $stall->menus()->orderBy('id')->get();

        // Penjualan hari ini = pesanan yang sudah selesai (dibayar tunai saat diambil)
        $done = Order::where('stall_id', $stall->id)
            ->where('status', 'selesai')
            ->whereDate('completed_at', today())
            ->get();

        $count = $done->count();
        $revenue = (int) $done->sum('total');

        // Grafik 5 jam terakhir (minimal sampai pukul 11.00)
        $byHour = $done->groupBy(fn (Order $o) => $o->completed_at->hour)->map->sum('total');
        $end = max(11, (int) ($byHour->keys()->max() ?? 11));
        $hours = collect(range($end - 4, $end))->map(fn (int $h) => [
            'label' => sprintf('%02d.00', $h),
            'total' => (int) ($byHour[$h] ?? 0),
        ])->values();

        return Inertia::render('pedagang/menu-stok', [
            'stall' => [
                'name' => $stall->name,
                'location' => $stall->location_code,
                'is_open' => $stall->is_open,
            ],
            'menus' => $menus->map(fn (Menu $m) => [
                'id' => $m->id,
                'name' => $m->name,
                'category' => $m->category,
                'price' => $m->price,
                'stock' => (int) $m->stock,
                'unit' => $m->unit,
                'prep_min' => $m->prep_min,
                'prep_max' => $m->prep_max,
                'is_active' => $m->is_active,
                'image' => $m->image,
            ])->values(),
            'stats' => [
                'total' => $menus->count(),
                'available' => $menus->filter(fn (Menu $m) => $m->is_active && $m->stock > 0)->count(),
                'soldOut' => $menus->filter(fn (Menu $m) => $m->stock === 0)->count(),
            ],
            'sales' => [
                'date' => now()->locale('id')->translatedFormat('j F Y'),
                'revenue' => $revenue,
                'count' => $count,
                'average' => $count > 0 ? (int) round($revenue / $count) : 0,
                'hours' => $hours,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $stall = $this->stallFor($request);
        $data = $request->validate($this->rules());

        $attrs = Arr::except($data, ['photo', 'remove_photo']);
        $attrs['is_active'] = true;

        $menu = $stall->menus()->create($attrs);

        if ($request->hasFile('photo')) {
            $this->savePhoto($menu, $request->file('photo'));
        }

        return back();
    }

    public function update(Request $request, Menu $menu): RedirectResponse
    {
        $this->authorizeMenu($request, $menu);
        $data = $request->validate($this->rules());

        $menu->update(Arr::except($data, ['photo', 'remove_photo']));

        if ($request->hasFile('photo')) {
            $this->savePhoto($menu, $request->file('photo'));
        } elseif ($request->boolean('remove_photo')) {
            MenuPhoto::where('menu_id', $menu->id)->delete();
            $menu->update(['image' => null]);
        }

        return back();
    }

    /** Saklar Aktif / Nonaktif */
    public function toggle(Request $request, Menu $menu): RedirectResponse
    {
        $this->authorizeMenu($request, $menu);

        if ($menu->stock === 0) {
            throw ValidationException::withMessages([
                'toggle' => "Stok {$menu->name} masih 0. Isi stoknya dulu lewat tombol ubah.",
            ]);
        }

        $menu->update(['is_active' => ! $menu->is_active]);

        return back();
    }

    public function destroy(Request $request, Menu $menu): RedirectResponse
    {
        $this->authorizeMenu($request, $menu);

        $inUse = OrderItem::where('menu_id', $menu->id)
            ->whereHas('order', fn ($q) => $q->whereIn('status', ['baru', 'diproses', 'siap']))
            ->exists();

        if ($inUse) {
            throw ValidationException::withMessages([
                'delete' => "{$menu->name} masih ada di pesanan yang berjalan. Selesaikan pesanannya dulu, atau matikan saklar statusnya.",
            ]);
        }

        $menu->delete(); // fotonya ikut terhapus (cascade)

        return back();
    }

    /** Tombol "Unduh rekap harian" (CSV, bisa dibuka di Excel) */
    public function export(Request $request): StreamedResponse
    {
        $stall = $this->stallFor($request);

        $orders = Order::with(['user:id,name', 'items'])
            ->where('stall_id', $stall->id)
            ->where('status', 'selesai')
            ->whereDate('completed_at', today())
            ->orderBy('completed_at')
            ->get();

        $filename = 'rekap-penjualan-'.today()->format('Y-m-d').'.csv';

        return response()->streamDownload(function () use ($orders) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF"); // agar Excel membaca UTF-8
            fputcsv($out, ['Kode', 'Waktu selesai', 'Pelanggan', 'Pesanan', 'Total (Rp)'], ',', '"', '');
            foreach ($orders as $o) {
                fputcsv($out, [
                    $o->code,
                    $o->completed_at->format('H.i'),
                    $o->user->name,
                    $o->items->map(fn ($i) => "{$i->qty}x {$i->name}")->implode('; '),
                    $o->total,
                ], ',', '"', '');
            }
            fputcsv($out, ['Total', '', '', $orders->count().' pesanan', $orders->sum('total')], ',', '"', '');
            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /** @return array<string, array<int, string>> */
    private function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:80'],
            'category' => ['required', 'in:makanan,minuman,camilan'],
            'price' => ['required', 'integer', 'min:500', 'max:1000000'],
            'stock' => ['required', 'integer', 'min:0', 'max:999'],
            'unit' => ['required', 'in:porsi,gelas'],
            'prep_min' => ['required', 'integer', 'min:1', 'max:120'],
            'prep_max' => ['required', 'integer', 'gte:prep_min', 'max:180'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_photo' => ['nullable', 'boolean'],
        ];
    }

    /** Simpan foto (sudah dikecilkan) ke database dan arahkan menu ke alamat /foto-menu/{id}. */
    private function savePhoto(Menu $menu, UploadedFile $file): void
    {
        [$mime, $bytes] = $this->compress($file);

        MenuPhoto::updateOrCreate(
            ['menu_id' => $menu->id],
            ['mime' => $mime, 'data' => base64_encode($bytes)],
        );

        // ?v=... membuat browser mengambil foto baru saat foto diganti
        $menu->update(['image' => '/foto-menu/'.$menu->id.'?v='.now()->timestamp]);
    }

    /**
     * Kecilkan foto (lebar maksimal 900 px, JPEG) supaya database tidak cepat penuh.
     * Kalau GD tidak tersedia atau gagal, foto asli yang disimpan.
     *
     * @return array{0: string, 1: string} [mime, isi]
     */
    private function compress(UploadedFile $file): array
    {
        $raw = (string) file_get_contents($file->getRealPath());
        $mime = $file->getMimeType() ?: 'image/jpeg';

        if (! function_exists('imagecreatefromstring')) {
            return [$mime, $raw];
        }

        try {
            @ini_set('memory_limit', '256M');

            $img = @imagecreatefromstring($raw);
            if ($img === false) {
                return [$mime, $raw];
            }

            // Latar putih untuk PNG/WebP transparan, karena hasilnya JPEG
            if ($mime !== 'image/jpeg') {
                $w = imagesx($img);
                $h = imagesy($img);
                $canvas = imagecreatetruecolor($w, $h);
                imagefill($canvas, 0, 0, imagecolorallocate($canvas, 255, 255, 255));
                imagecopy($canvas, $img, 0, 0, 0, 0, $w, $h);
                $img = $canvas;
            }

            if (imagesx($img) > 900) {
                $scaled = imagescale($img, 900);
                if ($scaled !== false) {
                    $img = $scaled;
                }
            }

            ob_start();
            imagejpeg($img, null, 82);
            $jpeg = (string) ob_get_clean();

            return $jpeg !== '' ? ['image/jpeg', $jpeg] : [$mime, $raw];
        } catch (\Throwable) {
            return [$mime, $raw];
        }
    }

    private function authorizeMenu(Request $request, Menu $menu): void
    {
        abort_unless($menu->stall_id === $this->stallFor($request)->id, 403);
    }

    private function stallFor(Request $request): Stall
    {
        return Stall::where('user_id', $request->user()->id)->where('status', 'aktif')->first()
            ?? abort(403, 'Akun ini belum terhubung dengan gerai yang aktif.');
    }
}
