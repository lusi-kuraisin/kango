<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use App\Models\Order;
use App\Models\Stall;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Validation\ValidationException;

/** Halaman detail satu gerai + nonaktifkan / aktifkan kembali. */
class StallDetailController extends Controller
{
    public function show(Stall $stall): Response
    {
        $orders = $stall->orders();

        return Inertia::render('admin/gerai-detail', [
            'stall' => [
                'id' => $stall->id,
                'name' => $stall->name,
                'owner_name' => $stall->owner_name,
                'owner_email' => $stall->owner_email,
                'location' => "Kantin UNPER · {$stall->location_code}",
                'menu_type' => $stall->menu_type,
                'description' => $stall->description,
                'hours' => $stall->hours_label,
                'status' => $stall->status,
                'is_open' => $stall->is_open,
                'submitted_at' => $stall->submitted_at?->locale('id')->translatedFormat('j F Y'),
            ],
            'stats' => [
                'menus' => $stall->menus()->count(),
                'orders' => (clone $orders)->count(),
                'completed' => (clone $orders)->where('status', 'selesai')->count(),
                'revenue' => (int) (clone $orders)->where('status', 'selesai')->sum('total'),
                'active' => (clone $orders)->whereIn('status', ['baru', 'diproses', 'siap'])->count(),
            ],
            'menus' => $stall->menus()->orderBy('id')->get()->map(fn (Menu $m) => [
                'id' => $m->id,
                'name' => $m->name,
                'price' => $m->price,
                'stock' => (int) $m->stock,
                'unit' => $m->unit,
                'is_active' => $m->is_active,
            ])->values(),
            'recent' => $stall->orders()->with('user:id,name')->latest()->limit(5)->get()->map(fn (Order $o) => [
                'id' => $o->id,
                'code' => $o->code,
                'customer' => $o->user->name,
                'status' => $o->status,
                'total' => $o->total,
                'date' => $o->created_at->locale('id')->translatedFormat('j M, H.i'),
            ])->values(),
        ]);
    }

    public function toggleStatus(Stall $stall): RedirectResponse
    {
        if (! in_array($stall->status, ['aktif', 'nonaktif'], true)) {
            throw ValidationException::withMessages([
                'status' => 'Hanya gerai yang aktif atau nonaktif yang bisa diubah statusnya.',
            ]);
        }

        if ($stall->status === 'aktif') {
            if ($stall->orders()->whereIn('status', ['baru', 'diproses', 'siap'])->exists()) {
                throw ValidationException::withMessages([
                    'status' => 'Masih ada pesanan yang belum selesai. Minta pedagang menyelesaikan atau menolaknya dulu.',
                ]);
            }
            $stall->update(['status' => 'nonaktif', 'is_open' => false]);
        } else {
            $stall->update(['status' => 'aktif']);
        }

        return back();
    }
}
