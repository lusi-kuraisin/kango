import { Head, Link, router } from '@inertiajs/react';
import { ChevronLeft } from 'lucide-react';
import { useState } from 'react';
import { adminNav } from '@/layouts/kango/admin-nav';
import SidebarLayout from '@/layouts/kango/sidebar-layout';
import { rupiah } from '@/lib/format';
import type { StallStatus } from '@/types/kango';

type Props = {
    stall: {
        id: number;
        name: string;
        owner_name: string;
        owner_email: string;
        location: string;
        menu_type: string;
        description: string | null;
        hours: string | null;
        status: StallStatus;
        is_open: boolean;
        submitted_at: string | null;
    };
    stats: { menus: number; orders: number; completed: number; revenue: number; active: number };
    menus: { id: number; name: string; price: number; stock: number; unit: string; is_active: boolean }[];
    recent: { id: number; code: string; customer: string; status: string; total: number; date: string }[];
};

const STATUS_LABEL: Record<StallStatus, string> = {
    menunggu: 'Menunggu verifikasi',
    aktif: 'Aktif',
    ditolak: 'Ditolak',
    nonaktif: 'Dinonaktifkan',
};

const STATUS_STYLE: Record<StallStatus, string> = {
    menunggu: 'bg-[#FCEBD0] text-[#8A5A12]',
    aktif: 'bg-kg-mint text-kg-green-dark',
    ditolak: 'bg-red-100 text-red-700',
    nonaktif: 'bg-kg-page text-kg-muted ring-1 ring-kg-line',
};

const ORDER_LABEL: Record<string, string> = {
    baru: 'Baru masuk',
    diproses: 'Dimasak',
    siap: 'Siap diambil',
    selesai: 'Selesai',
    dibatalkan: 'Dibatalkan',
};

const card = 'rounded-2xl bg-white shadow-sm ring-1 ring-kg-line';

export default function GeraiDetail({ stall, stats, menus, recent }: Props) {
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const canToggle = stall.status === 'aktif' || stall.status === 'nonaktif';

    const toggle = () => {
        const deactivating = stall.status === 'aktif';
        const msg = deactivating
            ? `Nonaktifkan ${stall.name}? Gerai tidak akan tampil di katalog dan pedagang tidak bisa mengelola pesanan.`
            : `Aktifkan kembali ${stall.name}?`;
        if (!window.confirm(msg)) return;

        setBusy(true);
        setError(null);
        router.patch(`/admin/gerai/${stall.id}/status`, {}, {
            preserveScroll: true,
            onError: (e) => setError(e.status ?? 'Status gerai gagal diubah.'),
            onFinish: () => setBusy(false),
        });
    };

    const statCards = [
        { label: 'Jumlah menu', value: String(stats.menus) },
        { label: 'Total pesanan', value: String(stats.orders) },
        { label: 'Pesanan selesai', value: String(stats.completed) },
        { label: 'Total penjualan', value: rupiah(stats.revenue) },
    ];

    const info = [
        ['Nama pedagang', stall.owner_name],
        ['Email', stall.owner_email],
        ['Lokasi gerai', stall.location],
        ['Jenis menu', stall.menu_type],
        ['Jam operasional', stall.hours ?? 'Belum diisi'],
        ['Diajukan', stall.submitted_at ?? '-'],
    ];

    return (
        <SidebarLayout
            brandSub="Admin kantin"
            nav={adminNav('gerai')}
            heading="Administrasi kantin"
            subheading="Universitas Perjuangan Tasikmalaya"
            badge={
                <span className="rounded-full bg-kg-mint px-4 py-1.5 text-xs font-semibold text-kg-green-dark">
                    Akses admin
                </span>
            }
            help={{ title: 'Kantin yang tertata, layanan lebih baik.', body: 'Verifikasi data gerai sebelum memberi akses.' }}
            account={{ name: 'Pengelola kantin', sub: 'Universitas Perjuangan' }}
        >
            <Head title={stall.name} />

            <Link href="/admin/gerai" className="mb-4 flex w-fit items-center gap-1 text-xs font-semibold text-kg-green-dark hover:underline">
                <ChevronLeft size={14} /> Kembali ke daftar gerai
            </Link>

            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">{stall.name}</h1>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className={'rounded-full px-3 py-1 text-[11px] font-medium ' + STATUS_STYLE[stall.status]}>
                            {STATUS_LABEL[stall.status]}
                        </span>
                        {stall.status === 'aktif' && (
                            <span className="text-[11px] text-kg-muted">{stall.is_open ? 'Sedang buka' : 'Sedang tutup'}</span>
                        )}
                    </div>
                </div>

                {canToggle && (
                    <button
                        type="button"
                        onClick={toggle}
                        disabled={busy}
                        className={
                            'h-11 rounded-xl px-5 text-sm font-semibold transition disabled:opacity-60 ' +
                            (stall.status === 'aktif'
                                ? 'text-red-700 ring-1 ring-red-200 hover:bg-red-50'
                                : 'bg-kg-green text-white hover:bg-kg-green-hover')
                        }
                    >
                        {stall.status === 'aktif' ? 'Nonaktifkan gerai' : 'Aktifkan kembali'}
                    </button>
                )}
            </div>

            {error && (
                <p role="alert" className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                    {error}
                </p>
            )}

            <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                {statCards.map((s) => (
                    <div key={s.label} className={card + ' p-4'}>
                        <p className="text-[11px] text-kg-muted">{s.label}</p>
                        <p className="mt-2 text-2xl font-bold">{s.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
                <section className={card + ' p-5'}>
                    <h2 className="mb-3 text-sm font-bold">Informasi gerai</h2>
                    {stall.description && (
                        <p className="mb-4 rounded-lg bg-kg-page px-3 py-2 text-xs text-kg-muted">{stall.description}</p>
                    )}
                    <dl className="space-y-3 text-xs">
                        {info.map(([k, v]) => (
                            <div key={k}>
                                <dt className="text-[11px] text-kg-muted">{k}</dt>
                                <dd className="mt-0.5 font-semibold break-words">{v}</dd>
                            </div>
                        ))}
                    </dl>
                    {stats.active > 0 && (
                        <p className="mt-4 rounded-lg bg-[#FCEBD0] px-3 py-2 text-[11px] text-[#8A5A12]">
                            Ada {stats.active} pesanan yang belum selesai.
                        </p>
                    )}
                </section>

                <div className="space-y-5">
                    <section className={card + ' p-5'}>
                        <h2 className="mb-3 text-sm font-bold">Menu ({menus.length})</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[420px] text-left text-xs">
                                <thead>
                                    <tr className="bg-kg-page text-kg-muted">
                                        <th className="px-3 py-2 font-medium">Nama menu</th>
                                        <th className="px-3 py-2 font-medium">Harga</th>
                                        <th className="px-3 py-2 font-medium">Stok</th>
                                        <th className="px-3 py-2 font-medium">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {menus.map((m) => (
                                        <tr key={m.id} className="border-b border-kg-line last:border-0">
                                            <td className="px-3 py-2.5 font-semibold">{m.name}</td>
                                            <td className="px-3 py-2.5">{rupiah(m.price)}</td>
                                            <td className="px-3 py-2.5">
                                                {m.stock} {m.unit}
                                            </td>
                                            <td className="px-3 py-2.5 text-kg-muted">
                                                {m.stock === 0 ? 'Habis' : m.is_active ? 'Aktif' : 'Nonaktif'}
                                            </td>
                                        </tr>
                                    ))}
                                    {menus.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="px-3 py-6 text-center text-kg-muted">
                                                Belum ada menu.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className={card + ' p-5'}>
                        <h2 className="mb-3 text-sm font-bold">Pesanan terbaru</h2>
                        {recent.length === 0 ? (
                            <p className="py-4 text-center text-xs text-kg-muted">Belum ada pesanan.</p>
                        ) : (
                            <ul className="divide-y divide-kg-line">
                                {recent.map((o) => (
                                    <li key={o.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                                        <div className="min-w-0">
                                            <p className="font-semibold">#{o.code}</p>
                                            <p className="truncate text-[11px] text-kg-muted">
                                                {o.customer} · {o.date}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold">{rupiah(o.total)}</p>
                                            <p className="text-[11px] text-kg-muted">{ORDER_LABEL[o.status] ?? o.status}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            </div>
        </SidebarLayout>
    );
}
