import { Head, Link, router } from '@inertiajs/react';
import { Check, ChevronRight, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import AddStallDialog from '@/components/kango/add-stall-dialog';
import { adminNav } from '@/layouts/kango/admin-nav';
import SidebarLayout from '@/layouts/kango/sidebar-layout';
import type { StallRow, StallStatus } from '@/types/kango';

type Props = {
    stalls: StallRow[];
    stats: { total: number; active: number; pending: number };
};

const STATUS_LABEL: Record<StallStatus, string> = {
    menunggu: 'Menunggu',
    aktif: 'Aktif',
    ditolak: 'Ditolak',
    nonaktif: 'Nonaktif',
};

const STATUS_STYLE: Record<StallStatus, string> = {
    menunggu: 'bg-[#FCEBD0] text-[#8A5A12]',
    aktif: 'bg-kg-mint text-kg-green-dark',
    ditolak: 'bg-red-100 text-red-700',
    nonaktif: 'bg-kg-page text-kg-muted ring-1 ring-kg-line',
};

export default function Gerai({ stalls, stats }: Props) {
    const [tab, setTab] = useState<'semua' | 'menunggu'>('semua');
    const [query, setQuery] = useState('');
    const [selectedId, setSelectedId] = useState<number | null>(
        (stalls.find((s) => s.status === 'menunggu') ?? stalls[0])?.id ?? null,
    );
    const [busy, setBusy] = useState(false);
    const [adding, setAdding] = useState(false);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return stalls.filter(
            (s) =>
                (tab === 'semua' || s.status === 'menunggu') &&
                (q === '' ||
                    s.name.toLowerCase().includes(q) ||
                    s.owner_name.toLowerCase().includes(q)),
        );
    }, [stalls, tab, query]);

    const selected = stalls.find((s) => s.id === selectedId) ?? stalls[0];
    const pending = stalls.filter((s) => s.status === 'menunggu');

    const act = (stall: StallRow, action: 'setujui' | 'tolak') => {
        if (action === 'tolak' && !window.confirm(`Tolak pendaftaran ${stall.name}?`)) return;
        setBusy(true);
        router.patch(
            `/admin/gerai/${stall.id}/${action}`,
            {},
            { preserveScroll: true, onFinish: () => setBusy(false) },
        );
    };

    const statCards = [
        { label: 'Total gerai', value: stats.total, note: 'Terdaftar di sistem', color: '' },
        { label: 'Gerai aktif', value: stats.active, note: 'Sudah diverifikasi', color: '' },
        { label: 'Perlu ditinjau', value: stats.pending, note: 'Pendaftaran baru', color: 'text-[#9A6412]' },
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
            help={{
                title: 'Kantin yang tertata, layanan lebih baik.',
                body: 'Verifikasi data gerai sebelum memberi akses.',
            }}
            account={{ name: 'Pengelola kantin', sub: 'Universitas Perjuangan' }}
        >
            <Head title="Kelola gerai" />

            <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Kelola gerai kantin</h1>
                    <p className="mt-1 text-sm text-kg-muted lg:hidden">
                        Tinjau pendaftaran pedagang dan kelola gerai yang bergabung.
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <p className="hidden text-xs text-kg-muted sm:block">Data contoh</p>
                    <button
                        type="button"
                        onClick={() => setAdding(true)}
                        className="flex h-11 items-center gap-2 rounded-xl bg-kg-green px-5 text-sm font-semibold text-white transition hover:bg-kg-green-hover focus-visible:ring-2 focus-visible:ring-kg-green/50 focus-visible:ring-offset-2 focus-visible:outline-none"
                    >
                        <Plus size={16} /> Tambah gerai
                    </button>
                </div>
            </div>

            <div className="mb-6 grid grid-cols-3 gap-3 lg:gap-4">
                {statCards.map((s) => (
                    <div key={s.label} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-kg-line">
                        <p className="text-[11px] text-kg-muted">{s.label}</p>
                        <p className={'my-1 text-2xl font-bold ' + s.color}>{s.value}</p>
                        <p className="text-[11px] text-kg-muted">{s.note}</p>
                    </div>
                ))}
            </div>

            <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
                {/* Daftar gerai */}
                <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-kg-line lg:p-6">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-lg font-bold">Daftar gerai</h2>
                        <label className="flex h-10 w-full items-center gap-2 rounded-lg bg-kg-page px-3 ring-1 ring-kg-line focus-within:ring-2 focus-within:ring-kg-green/40 sm:w-64">
                            <Search size={16} className="text-kg-muted" />
                            <input
                                type="search"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Cari gerai atau pedagang..."
                                aria-label="Cari gerai"
                                className="w-full bg-transparent text-xs outline-none"
                            />
                        </label>
                    </div>

                    <div className="mb-4 flex gap-2">
                        {([
                            ['semua', `Semua (${stalls.length})`],
                            ['menunggu', `Menunggu (${pending.length})`],
                        ] as const).map(([key, label]) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setTab(key)}
                                aria-pressed={tab === key}
                                className={
                                    'h-8 rounded-full px-4 text-xs font-medium ' +
                                    (tab === key ? 'bg-kg-mint font-semibold text-kg-green-dark' : 'text-kg-muted hover:bg-kg-page')
                                }
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[460px] text-left text-xs">
                            <thead>
                                <tr className="bg-kg-page text-kg-muted">
                                    <th className="px-3 py-2.5 font-medium">Gerai / pedagang</th>
                                    <th className="px-3 py-2.5 font-medium">Lokasi</th>
                                    <th className="px-3 py-2.5 font-medium">Status</th>
                                    <th className="px-3 py-2.5" />
                                </tr>
                            </thead>
                            <tbody>
                                {visible.map((s) => (
                                    <tr
                                        key={s.id}
                                        onClick={() => setSelectedId(s.id)}
                                        className={
                                            'cursor-pointer border-b border-kg-line transition last:border-0 hover:bg-kg-page ' +
                                            (selected?.id === s.id ? 'bg-kg-mint/60' : '')
                                        }
                                    >
                                        <td className="px-3 py-3">
                                            <p className="font-semibold">{s.name}</p>
                                            <p className="text-[11px] text-kg-muted">{s.owner_name}</p>
                                        </td>
                                        <td className="px-3 py-3 font-semibold">{s.location_code}</td>
                                        <td className="px-3 py-3">
                                            <span className={'rounded-full px-3 py-1 text-[11px] font-medium ' + STATUS_STYLE[s.status]}>
                                                {STATUS_LABEL[s.status]}
                                            </span>
                                        </td>
                                        <td className="px-3 py-3">
                                            <Link
                                                href={`/admin/gerai/${s.id}`}
                                                onClick={(e) => e.stopPropagation()}
                                                className="flex items-center gap-1 font-semibold text-kg-green hover:underline"
                                            >
                                                Detail <ChevronRight size={14} className="text-kg-muted" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                {visible.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="px-3 py-8 text-center text-kg-muted">
                                            Tidak ada gerai yang cocok.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <p className="mt-4 text-[11px] text-kg-muted">
                        Menampilkan {visible.length} dari {stalls.length} gerai
                    </p>
                </section>

                {/* Panel tinjau (desktop: gerai terpilih) */}
                {selected && (
                    <div className="hidden lg:block">
                        <ReviewPanel stall={selected} busy={busy} onAct={act} />
                    </div>
                )}
            </div>

            {/* Panel tinjau (mobile: semua yang menunggu) */}
            {pending.length > 0 && (
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:hidden">
                    {pending.map((s) => (
                        <ReviewPanel key={s.id} stall={s} busy={busy} onAct={act} />
                    ))}
                </div>
            )}
            {adding && <AddStallDialog onClose={() => setAdding(false)} />}
        </SidebarLayout>
    );
}

function ReviewPanel({
    stall,
    busy,
    onAct,
}: {
    stall: StallRow;
    busy: boolean;
    onAct: (s: StallRow, a: 'setujui' | 'tolak') => void;
}) {
    const badge = {
        menunggu: 'Menunggu verifikasi',
        aktif: 'Gerai aktif',
        ditolak: 'Pendaftaran ditolak',
        nonaktif: 'Gerai dinonaktifkan',
    }[stall.status];

    const rows = [
        ['Nama pedagang', stall.owner_name],
        ['Email', stall.owner_email],
        ['Lokasi gerai', stall.location],
        ['Jenis menu', stall.menu_type],
    ];

    return (
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-kg-line">
            <h2 className="mb-3 text-sm font-bold">Tinjau pendaftaran</h2>
            <span className={'inline-block rounded-full px-3 py-1 text-[11px] font-medium ' + STATUS_STYLE[stall.status]}>
                {badge}
            </span>
            <p className="mt-3 text-xl font-bold">{stall.name}</p>
            {stall.submitted_at && (
                <p className="mt-1 text-[11px] text-kg-muted">Diajukan {stall.submitted_at}</p>
            )}

            <dl className="my-4 space-y-3 border-t border-kg-line pt-4 text-xs">
                {rows.map(([k, v]) => (
                    <div key={k}>
                        <dt className="text-[11px] text-kg-muted">{k}</dt>
                        <dd className="mt-0.5 font-semibold break-words">{v}</dd>
                    </div>
                ))}
            </dl>

            {stall.status === 'menunggu' ? (
                <div className="grid grid-cols-[1fr_auto] gap-2">
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => onAct(stall, 'setujui')}
                        className="flex h-11 items-center justify-center gap-2 rounded-lg bg-kg-green px-4 text-xs font-semibold text-white hover:bg-kg-green-hover disabled:opacity-60"
                    >
                        <Check size={14} /> Setujui gerai
                    </button>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => onAct(stall, 'tolak')}
                        className="h-11 rounded-lg px-5 text-xs font-semibold ring-1 ring-kg-line hover:bg-kg-page disabled:opacity-60"
                    >
                        Tolak
                    </button>
                </div>
            ) : (
                <p className="rounded-lg bg-kg-page px-3 py-2 text-[11px] text-kg-muted">
                    {stall.status === 'aktif'
                        ? 'Gerai ini sudah diverifikasi dan tampil di katalog mahasiswa.'
                        : stall.status === 'nonaktif'
                          ? 'Gerai ini dinonaktifkan dan tidak tampil di katalog mahasiswa.'
                          : 'Pendaftaran ini sudah ditolak.'}
                </p>
            )}

            <Link
                href={`/admin/gerai/${stall.id}`}
                className="mt-3 block text-center text-xs font-semibold text-kg-green hover:underline"
            >
                Lihat detail gerai
            </Link>
        </section>
    );
}
