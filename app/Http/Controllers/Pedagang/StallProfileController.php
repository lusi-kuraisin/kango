<?php

namespace App\Http\Controllers\Pedagang;

use App\Http\Controllers\Controller;
use App\Models\Stall;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/** Halaman "Profil gerai": nama, jenis menu, deskripsi, jam operasional. */
class StallProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        $stall = $this->stallFor($request);

        return Inertia::render('pedagang/profil', [
            'stall' => [
                'name' => $stall->name,
                'location' => $stall->location_code,
                'is_open' => $stall->is_open,
                'menu_type' => $stall->menu_type,
                'description' => $stall->description,
                'opens_at' => $stall->opens_at,
                'closes_at' => $stall->closes_at,
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $stall = $this->stallFor($request);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'menu_type' => ['required', Rule::in(Stall::MENU_TYPES)],
            'description' => ['nullable', 'string', 'max:160'],
            'opens_at' => ['nullable', 'date_format:H:i', 'required_with:closes_at'],
            'closes_at' => ['nullable', 'date_format:H:i', 'required_with:opens_at', 'after:opens_at'],
        ], [
            'opens_at.required_with' => 'Isi jam buka dan jam tutup sekaligus.',
            'closes_at.required_with' => 'Isi jam buka dan jam tutup sekaligus.',
            'closes_at.after' => 'Jam tutup harus setelah jam buka.',
        ]);

        $stall->update($data);

        return back();
    }

    private function stallFor(Request $request): Stall
    {
        return Stall::where('user_id', $request->user()->id)->where('status', 'aktif')->first()
            ?? abort(403, 'Akun ini belum terhubung dengan gerai yang aktif.');
    }
}
