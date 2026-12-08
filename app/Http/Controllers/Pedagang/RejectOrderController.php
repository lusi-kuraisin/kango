<?php

namespace App\Http\Controllers\Pedagang;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Stall;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/** Pedagang menolak pesanan yang baru masuk (stok dikembalikan). */
class RejectOrderController extends Controller
{
    public function __invoke(Request $request, Order $order): RedirectResponse
    {
        $stall = Stall::where('user_id', $request->user()->id)->where('status', 'aktif')->first();
        abort_unless($stall && $order->stall_id === $stall->id, 403);

        $data = $request->validate([
            'reason' => ['required', 'string', 'min:3', 'max:120'],
        ], [
            'reason.required' => 'Tulis alasan penolakan supaya mahasiswa tahu.',
            'reason.min' => 'Alasan terlalu singkat.',
        ]);

        if (! $order->cancel('pedagang', $data['reason'])) {
            throw ValidationException::withMessages([
                'reason' => 'Pesanan ini sudah diproses atau dibatalkan, jadi tidak bisa ditolak.',
            ]);
        }

        return back();
    }
}
