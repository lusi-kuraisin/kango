<?php

namespace App\Http\Controllers\Pedagang;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Stall;
use Illuminate\Http\Request;
use Carbon\CarbonInterface;
use Carbon\CarbonPeriod;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Halaman "Penjualan": laporan per rentang tanggal (maksimal 31 hari). */
class SalesController extends Controller
{
    public function index(Request $request): Response
    {
        $stall = $this->stallFor($request);
        [$from, $to] = $this->range($request);

        $orders = $this->completed($stall, $from, $to);

        $revenue = (int) $orders->sum('total');
        $count = $orders->count();

        $byDay = $orders->groupBy(fn (Order $o) => $o->completed_at->format('Y-m-d'));
        $days = collect(CarbonPeriod::create($from->copy()->startOfDay(), $to->copy()->startOfDay()))
            ->map(function (CarbonInterface $d) use ($byDay) {
                $day = $byDay->get($d->format('Y-m-d'), collect());

                return [
                    'label' => $d->format('d/m'),
                    'total' => (int) $day->sum('total'),
                    'count' => $day->count(),
                ];
            })->values();

        $top = $orders->flatMap(fn (Order $o) => $o->items)
            ->groupBy('name')
            ->map(fn ($g, $name) => [
                'name' => $name,
                'qty' => (int) $g->sum('qty'),
                'revenue' => (int) $g->sum(fn ($i) => $i->price * $i->qty),
            ])
            ->sortByDesc('qty')
            ->take(5)
            ->values()
            ->map(fn ($row) => $row + [
                'share' => $revenue > 0 ? (int) round($row['revenue'] / $revenue * 100) : 0,
            ]);

        $cancelled = Order::where('stall_id', $stall->id)
            ->where('status', 'dibatalkan')
            ->whereBetween('cancelled_at', [$from, $to])
            ->count();

        return Inertia::render('pedagang/penjualan', [
            'stall' => [
                'name' => $stall->name,
                'location' => $stall->location_code,
                'is_open' => $stall->is_open,
            ],
            'filter' => [
                'from' => $from->format('Y-m-d'),
                'to' => $to->format('Y-m-d'),
                'today' => today()->format('Y-m-d'),
            ],
            'stats' => [
                'revenue' => $revenue,
                'count' => $count,
                'average' => $count > 0 ? (int) round($revenue / $count) : 0,
                'cancelled' => $cancelled,
            ],
            'days' => $days,
            'top' => $top,
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $stall = $this->stallFor($request);
        [$from, $to] = $this->range($request);

        $orders = $this->completed($stall, $from, $to);
        $filename = 'penjualan-'.$from->format('Ymd').'-'.$to->format('Ymd').'.csv';

        return response()->streamDownload(function () use ($orders) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['Kode', 'Tanggal', 'Waktu selesai', 'Pelanggan', 'Pesanan', 'Total (Rp)'], ',', '"', '');
            foreach ($orders as $o) {
                fputcsv($out, [
                    $o->code,
                    $o->completed_at->format('Y-m-d'),
                    $o->completed_at->format('H.i'),
                    $o->user->name,
                    $o->items->map(fn ($i) => "{$i->qty}x {$i->name}")->implode('; '),
                    $o->total,
                ], ',', '"', '');
            }
            fputcsv($out, ['Total', '', '', '', $orders->count().' pesanan', $orders->sum('total')], ',', '"', '');
            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /** @return \Illuminate\Support\Collection<int, Order> */
    private function completed(Stall $stall, CarbonInterface $from, CarbonInterface $to)
    {
        return Order::with(['user:id,name', 'items'])
            ->where('stall_id', $stall->id)
            ->where('status', 'selesai')
            ->whereBetween('completed_at', [$from, $to])
            ->orderBy('completed_at')
            ->get();
    }

    /** @return array{0: CarbonInterface, 1: CarbonInterface} */
    private function range(Request $request): array
    {
        $to = $this->parse($request->query('to')) ?? today();
        $from = $this->parse($request->query('from')) ?? $to->copy()->subDays(6);

        if ($from->gt($to)) {
            [$from, $to] = [$to, $from];
        }
        if ($from->copy()->startOfDay()->diffInDays($to->copy()->startOfDay(), true) > 30) {
            $from = $to->copy()->subDays(30);
        }

        return [$from->startOfDay(), $to->endOfDay()];
    }

    private function parse(mixed $value): ?CarbonInterface
    {
        if (! is_string($value) || ! preg_match('/^\d{4}-\d{2}-\d{2}$/', $value)) {
            return null;
        }

        try {
            return Carbon::createFromFormat('Y-m-d', $value)->startOfDay();
        } catch (\Throwable) {
            return null;
        }
    }

    private function stallFor(Request $request): Stall
    {
        return Stall::where('user_id', $request->user()->id)->where('status', 'aktif')->first()
            ?? abort(403, 'Akun ini belum terhubung dengan gerai yang aktif.');
    }
}
