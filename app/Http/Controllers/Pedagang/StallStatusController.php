<?php

namespace App\Http\Controllers\Pedagang;

use App\Http\Controllers\Controller;
use App\Models\Stall;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

/** Saklar Gerai buka / tutup. */
class StallStatusController extends Controller
{
    public function __invoke(Request $request): RedirectResponse
    {
        $stall = Stall::where('user_id', $request->user()->id)->where('status', 'aktif')->firstOrFail();
        $stall->update(['is_open' => ! $stall->is_open]);

        return back();
    }
}
