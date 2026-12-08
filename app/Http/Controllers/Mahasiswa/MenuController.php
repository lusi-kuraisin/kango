<?php

namespace App\Http\Controllers\Mahasiswa;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use Inertia\Inertia;
use Inertia\Response;

class MenuController extends Controller
{
    public function index(): Response
    {
        $menus = Menu::with('stall')
            ->where('is_active', true)
            ->whereHas('stall', fn ($q) => $q->where('status', 'aktif'))
            ->orderBy('id')
            ->get()
            ->map(fn (Menu $m) => [
                'id' => $m->id,
                'name' => $m->name,
                'price' => $m->price,
                'category' => $m->category,
                'stock' => $m->stock,
                'unit' => $m->unit,
                'prep' => "{$m->prep_min}–{$m->prep_max} menit",
                'image' => $m->image,
                'stall' => ['id' => $m->stall->id, 'name' => $m->stall->name, 'location' => $m->stall->location_code, 'open' => $m->stall->is_open],
            ]);

        return Inertia::render('mahasiswa/menu', ['menus' => $menus]);
    }
}
