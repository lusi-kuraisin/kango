import { Head, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { adminNav } from '@/layouts/kango/admin-nav';
import SidebarLayout from '@/layouts/kango/sidebar-layout';
import type { UserRow } from '@/types/kango';

type Role = UserRow['role'];

type Props = {
    users: UserRow[];
    stats: { total: number; mahasiswa: number; pedagang: number; admin: number };
};

const ROLE_LABEL: Record<Role, string> = { mahasiswa: 'Mahasiswa', pedagang: 'Pedagang', admin: 'Admin' };
const card = 'rounded-2xl bg-white shadow-sm ring-1 ring-kg-line';

export default function Akses({ users, stats }: Props) {
    const [tab, setTab] = useState<'semua' | Role>('semua');
    const [query, setQuery] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return users.filter(
            (u) =>
                (tab === 'semua' || u.role === tab) &&
                (q === '' || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)),
        );
    }, [users, tab, query]);

    const send = (u: UserRow, path: 'peran' | 'status', data: Record<string, string> = {}) => {
        setBusyId(u.id);
        setError(null);
        router.patch(`/admin/akses/${u.id}/${path}`, data, {
            preserveScroll: true,
            onError: (e) => setError(e.access ?? e.role ?? 'Perubahan gagal disimpan.'),
            onFinish: () => setBusyId(null),
        });
    };

    const changeRole = (u: UserRow, role: Role) => {
        if (role === u.role) return;
        if (role === 'admin' && !window.confirm(`Jadikan ${u.name} sebagai admin?`)) return;
        send(u, 'peran', { role });
    };

    const toggleStatus = (u: UserRow) => {
        if (u.is_active && !window.confirm(`Nonaktifkan akun ${u.name}? Akun ini tidak akan bisa masuk.`)) return;
        send(u, 'status');
    };

    const statCards = [
        { label: 'Total pengguna', value: stats.total },
        { label: 'Mahasiswa', value: stats.mahasiswa },
        { label: 'Pedagang', value: stats.pedagang },
        { label: 'Admin', value: stats.admin },
    ];

    const tabs: ['semua' | Role, string][] = [
        ['semua', `Semua (${stats.total})`],
        ['mahasiswa', `Mahasiswa (${stats.mahasiswa})`],
        ['pedagang', `Pedagang (${stats.pedagang})`],
        ['admin', `Admin (${stats.admin})`],
    ];

    return (
        <SidebarLayout
            brandSub="Admin kantin"
            nav={adminNav('akses')}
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
            <Head title="Hak akses" />

            <div className="mb-6">
                <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Hak akses</h1>
                <p className="mt-1 text-sm text-kg-muted">Atur peran dan status akun pengguna KanGO.</p>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                {statCards.map((s) => (
                    <div key={s.label} className={card + ' p-4'}>
                        <p className="text-[11px] text-kg-muted">{s.label}</p>
                        <p className="mt-2 text-2xl font-bold">{s.value}</p>
                    </div>
                ))}
            </div>

            <section className={card + ' p-4 lg:p-6'}>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-bold">Daftar pengguna</h2>
                    <label className="flex h-10 w-full items-center gap-2 rounded-lg bg-kg-page px-3 ring-1 ring-kg-line focus-within:ring-2 focus-within:ring-kg-green/40 sm:w-64">
                        <Search size={16} className="text-kg-muted" />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Cari nama atau email..."
                            aria-label="Cari pengguna"
                            className="w-full bg-transparent text-xs outline-none"
                        />
                    </label>
                </div>

                <div className="mb-4 flex flex-wrap gap-2">
                    {tabs.map(([key, label]) => (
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

                {error && (
                    <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                        {error}
                    </p>
                )}

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-left text-xs">
                        <thead>
                            <tr className="bg-kg-page text-kg-muted">
                                <th className="px-3 py-2.5 font-medium">Pengguna</th>
                                <th className="px-3 py-2.5 font-medium">Peran</th>
                                <th className="px-3 py-2.5 font-medium">Status</th>
                                <th className="px-3 py-2.5 font-medium">Bergabung</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visible.map((u) => (
                                <tr key={u.id} className="border-b border-kg-line last:border-0">
                                    <td className="px-3 py-3.5">
                                        <p className="font-semibold">
                                            {u.name}
                                            {u.is_self && <span className="ml-2 text-[10px] font-medium text-kg-green">(kamu)</span>}
                                        </p>
                                        <p className="text-[11px] text-kg-muted">{u.email}</p>
                                        {u.stall && <p className="text-[11px] text-kg-muted">Gerai: {u.stall}</p>}
                                    </td>
                                    <td className="px-3 py-3.5">
                                        <select
                                            aria-label={`Peran ${u.name}`}
                                            value={u.role}
                                            disabled={u.is_self || busyId === u.id}
                                            onChange={(e) => changeRole(u, e.target.value as Role)}
                                            className="h-9 rounded-lg border border-kg-line bg-white px-2 text-xs outline-none focus:border-kg-green disabled:bg-kg-page disabled:text-kg-muted"
                                        >
                                            {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
                                                <option key={r} value={r}>
                                                    {ROLE_LABEL[r]}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="px-3 py-3.5">
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={u.is_active}
                                                aria-label={`Status akun ${u.name}`}
                                                disabled={u.is_self || busyId === u.id}
                                                onClick={() => toggleStatus(u)}
                                                className={
                                                    'relative h-5 w-9 shrink-0 rounded-full transition focus-visible:ring-2 focus-visible:ring-kg-green/40 focus-visible:outline-none disabled:opacity-50 ' +
                                                    (u.is_active ? 'bg-kg-green' : 'bg-[#D5DAD3]')
                                                }
                                            >
                                                <span
                                                    className={
                                                        'absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform ' +
                                                        (u.is_active ? 'translate-x-4' : '')
                                                    }
                                                />
                                            </button>
                                            <span className="text-[11px] text-kg-muted">{u.is_active ? 'Aktif' : 'Nonaktif'}</span>
                                        </div>
                                    </td>
                                    <td className="px-3 py-3.5 text-kg-muted">{u.joined}</td>
                                </tr>
                            ))}
                            {visible.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-3 py-8 text-center text-kg-muted">
                                        Tidak ada pengguna yang cocok.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <p className="mt-4 text-[11px] text-kg-muted">
                    Menampilkan {visible.length} dari {users.length} pengguna
                </p>
            </section>

            <div className="mt-5 rounded-2xl bg-kg-mint p-5 text-xs leading-relaxed text-kg-muted">
                <p className="font-semibold text-kg-green-dark">Tentang status akun</p>
                <p className="mt-1">
                    Akun yang dinonaktifkan tidak bisa masuk, dan gerai miliknya otomatis ditutup. Akun pedagang yang
                    memiliki gerai tidak bisa diubah perannya.
                </p>
            </div>
        </SidebarLayout>
    );
}
