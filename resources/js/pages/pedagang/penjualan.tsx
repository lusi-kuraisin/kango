import { Head, router } from '@inertiajs/react';
import { Download } from 'lucide-react';
import { useState } from 'react';
import StallStatusToggle from '@/components/kango/stall-status-toggle';
import { merchantNav } from '@/layouts/kango/merchant-nav';
import SidebarLayout from '@/layouts/kango/sidebar-layout';
import { rupiah } from '@/lib/format';

type Props = {
    stall: { name: string; location: string; is_open: boolean };
    filter: { from: string; to: string; today: string };
    stats: { revenue: number; count: number; average: number; cancelled: number };
    days: { label: string; total: number; count: number }[];
    top: { name: string; qty: number; revenue: number; share: number }[];
};

const pad = (n: number) => String(n).padStart(2, '0');
const toStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const shift = (s: string, n: number) => {
    const [y, m, d] = s.split('-').map(Number);
    return toStr(new Date(y, m - 1, d + n));
};

const card = 'rounded-2xl bg-white shadow-sm ring-1 ring-kg-line';

export default function Penjualan({ stall, filter, stats, days, top }: Props) {
    const [from, setFrom] = useState(filter.from);
    const [to, setTo] = useState(filter.to);

    const presets = [
        { label: 'Hari ini', from: filter.today, to: filter.today },
        { label: '7 hari', from: shift(filter.today, -6), to: filter.today },
        { label: '30 hari', from: shift(filter.today, -29), to: filter.today },
    ];

    const apply = (f: string, t: string) => {
        setFrom(f);
        setTo(t);
        router.get('/pedagang/penjualan', { from: f, to: t }, { preserveScroll: true, preserveState: true });
    };

    const maxDay = Math.max(...days.map((d) => d.total), 1);
    const step = Math.ceil(days.length / 8);
    const csvHref = `/pedagang/penjualan/rekap?from=${filter.from}&to=${filter.to}`;

    const statCards = [
        { label: 'Total penjualan', value: rupiah(stats.revenue), color: 'text-kg-green' },
        { label: 'Pesanan selesai', value: String(stats.count), color: '' },
        { label: 'Rata-rata transaksi', value: rupiah(stats.average), color: '' },
        { label: 'Pesanan dibatalkan', value: String(stats.cancelled), color: '' },
    ];

    return (
        <SidebarLayout
            brandSub="Ruang pedagang"
            nav={merchantNav('penjualan')}
            heading={stall.name}
            subheading="Kantin UNPER / Penjualan"
            badge={<StallStatusToggle isOpen={stall.is_open} />}
            help={{ title: 'Baru pakai KanGO?', body: 'Lihat panduan singkat untuk mulai berjualan.', action: 'Buka panduan →' }}
            account={{ name: stall.name, sub: `Gerai ${stall.location} · Pedagang` }}
        >
            <Head title="Penjualan" />

            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Penjualan</h1>
                    <p className="mt-1 text-sm text-kg-muted">
                        Pantau hasil jualan gerai pada rentang tanggal yang kamu pilih.
                    </p>
                </div>
                <a
                    href={csvHref}
                    download
                    className="flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-xs font-semibold ring-1 ring-kg-line transition hover:bg-kg-mint"
                >
                    <Download size={14} className="text-kg-green" /> Unduh CSV
                </a>
            </div>

            {/* Filter tanggal */}
            <section className={card + ' mb-5 flex flex-wrap items-end gap-4 p-4'}>
                <div className="flex gap-2">
                    {presets.map((p) => (
                        <button
                            key={p.label}
                            type="button"
                            onClick={() => apply(p.from, p.to)}
                            aria-pressed={filter.from === p.from && filter.to === p.to}
                            className={
                                'h-9 rounded-full px-4 text-xs font-medium ' +
                                (filter.from === p.from && filter.to === p.to
                                    ? 'bg-kg-green text-white'
                                    : 'bg-kg-page ring-1 ring-kg-line hover:bg-kg-mint')
                            }
                        >
                            {p.label}
                        </button>
                    ))}
                </div>

                <div className="flex flex-wrap items-end gap-3">
                    <label className="text-[11px] text-kg-muted">
                        Dari
                        <input
                            type="date"
                            value={from}
                            max={filter.today}
                            onChange={(e) => setFrom(e.target.value)}
                            className="mt-1 block h-9 rounded-lg border border-kg-line bg-white px-2 text-xs text-kg-ink outline-none focus:border-kg-green"
                        />
                    </label>
                    <label className="text-[11px] text-kg-muted">
                        Sampai
                        <input
                            type="date"
                            value={to}
                            max={filter.today}
                            onChange={(e) => setTo(e.target.value)}
                            className="mt-1 block h-9 rounded-lg border border-kg-line bg-white px-2 text-xs text-kg-ink outline-none focus:border-kg-green"
                        />
                    </label>
                    <button
                        type="button"
                        onClick={() => apply(from, to)}
                        className="h-9 rounded-lg bg-kg-green px-4 text-xs font-semibold text-white hover:bg-kg-green-hover"
                    >
                        Terapkan
                    </button>
                </div>
                <p className="text-[11px] text-kg-muted">Maksimal 31 hari.</p>
            </section>

            <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                {statCards.map((s) => (
                    <div key={s.label} className={card + ' p-4'}>
                        <p className="text-[11px] text-kg-muted">{s.label}</p>
                        <p className={'mt-2 text-2xl font-bold ' + s.color}>{s.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
                {/* Grafik harian */}
                <section className={card + ' p-5 lg:p-6'}>
                    <h2 className="text-lg font-bold">Penjualan per hari</h2>
                    <p className="text-[11px] text-kg-muted">Dari pesanan yang selesai dan dibayar.</p>

                    {stats.count === 0 ? (
                        <p className="py-16 text-center text-sm text-kg-muted">
                            Belum ada penjualan pada rentang tanggal ini.
                        </p>
                    ) : (
                        <div className="mt-6 flex h-48 items-end gap-1.5" role="img" aria-label="Grafik penjualan per hari">
                            {days.map((d, i) => (
                                <div key={d.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                                    <div
                                        title={`${d.label}: ${rupiah(d.total)} (${d.count} pesanan)`}
                                        className={'w-full rounded-md ' + (d.total === maxDay ? 'bg-kg-green' : 'bg-[#C9DFCF]')}
                                        style={{ height: `${Math.max((d.total / maxDay) * 100, 4)}%` }}
                                    />
                                    <span className="h-3 text-[10px] text-kg-muted">
                                        {i % step === 0 ? d.label : ''}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Menu terlaris */}
                <section className={card + ' p-5 lg:p-6'}>
                    <h2 className="text-lg font-bold">Menu terlaris</h2>
                    <p className="text-[11px] text-kg-muted">Berdasarkan jumlah terjual.</p>

                    {top.length === 0 ? (
                        <p className="py-10 text-center text-sm text-kg-muted">Belum ada data.</p>
                    ) : (
                        <ol className="mt-5 space-y-4">
                            {top.map((t, i) => (
                                <li key={t.name}>
                                    <div className="flex items-baseline justify-between gap-3 text-xs">
                                        <p className="font-semibold">
                                            {i + 1}. {t.name}
                                        </p>
                                        <p className="shrink-0 text-kg-muted">{t.qty} terjual</p>
                                    </div>
                                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-kg-page">
                                        <div className="h-full rounded-full bg-kg-green" style={{ width: `${t.share}%` }} />
                                    </div>
                                    <p className="mt-1 text-[11px] text-kg-muted">
                                        {rupiah(t.revenue)} · {t.share}% dari penjualan
                                    </p>
                                </li>
                            ))}
                        </ol>
                    )}
                </section>
            </div>

            <p className="mt-5 text-[11px] text-kg-muted">Data contoh • Pembayaran tunai di gerai.</p>
        </SidebarLayout>
    );
}
