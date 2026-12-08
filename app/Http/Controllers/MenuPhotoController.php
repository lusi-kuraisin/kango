<?php

namespace App\Http\Controllers;

use App\Models\MenuPhoto;
use Illuminate\Http\Response;

/** Menyajikan foto menu yang disimpan di database. */
class MenuPhotoController extends Controller
{
    public function show(int $menu): Response
    {
        $photo = MenuPhoto::where('menu_id', $menu)->first();
        abort_unless($photo, 404);

        // Alamat foto memuat ?v=<waktu>, jadi aman di-cache lama oleh browser/CDN
        return response(base64_decode($photo->data), 200, [
            'Content-Type' => $photo->mime,
            'Cache-Control' => 'public, max-age=31536000, immutable',
        ]);
    }
}
