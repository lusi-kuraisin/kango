import { Head, router, useForm } from '@inertiajs/react';
import { Download, ImagePlus, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { FieldError, TextField, inputClass } from '@/components/kango/form-field';
import SafeImage from '@/components/kango/safe-image';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { merchantNav } from '@/layouts/kango/merchant-nav';
import StallStatusToggle from '@/components/kango/stall-status-toggle';
import SidebarLayout from '@/layouts/kango/sidebar-layout';
import { rupiah } from '@/lib/format';
import type { Category, MenuRow, SalesSummary } from '@/types/kango';

type Props = {
    stall: { name: string; location: string; is_open: boolean };
    menus: MenuRow[];
    stats: { total: number; available: number; soldOut: number };
    sales: SalesSummary;
};

const CATEGORY_LABEL: Record<Category, string> = {
    makanan: 'Makanan',
    minuman: 'Minuman',
    camilan: 'Camilan',
};

function statusOf(m: MenuRow) {
    if (m.stock === 0) return { label: 'Habis', on: false };
    if (!m.is_active) return { label: 'Nonaktif', on: false };
    return { label: 'Aktif', on: true };
}

const card = 'rounded-2xl bg-white shadow-sm ring-1 ring-kg-line';

export default function MenuStok({ stall, menus, stats, sales }: Props) {
    const [query, setQuery] = useState('');
    const [dialog, setDialog] = useState<{ menu: MenuRow | null } | null>(null);
    const [toggleError, setToggleError] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return q === '' ? menus : menus.filter((m) => m.name.toLowerCase().includes(q));
    }, [menus, query]);

    const toggle = (m: MenuRow) => {
        setBusyId(m.id);
        setToggleError(null);
        router.patch(
            `/pedagang/menu/${m.id}/aktif`,
            {},
            {
                preserveScroll: true,
                onError: (e) => setToggleError(e.toggle ?? 'Status menu gagal diubah.'),
                onFinish: () => setBusyId(null),
            },
        );
    };

    const destroy = (m: MenuRow) => {
        if (!window.confirm(`Hapus menu "${m.name}"? Tindakan ini tidak bisa dibatalkan.`)) return;
        setToggleError(null);
        router.delete(`/pedagang/menu/${m.id}`, {
            preserveScroll: true,
            onError: (e) => setToggleError(e.delete ?? 'Menu gagal dihapus.'),
        });
    };

    const maxHour = Math.max(...sales.hours.map((h) => h.total), 1);
    const peakHour = sales.hours.reduce((a, b) => (b.total > a.total ? b : a), sales.hours[0]);

    const statCards = [
        { label: 'Total menu', value: stats.total, color: '' },
        { label: 'Tersedia', value: stats.available, color: 'text-kg-green' },
        { label: 'Stok habis', value: stats.soldOut, color: '' },
    ];

    return (
        <SidebarLayout
            brandSub="Ruang pedagang"
            nav={merchantNav('menu')}
            heading={stall.name}
            subheading="Kantin UNPER / Menu & stok"
            badge={<StallStatusToggle isOpen={stall.is_open} />}
            help={{
                title: 'Baru pakai KanGO?',
                body: 'Lihat panduan singkat untuk mulai berjualan.',
                action: 'Buka panduan →',
            }}
            account={{ name: stall.name, sub: `Gerai ${stall.location} · Pedagang` }}
        >
            <Head title="Menu & stok" />

            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Menu & penjualan</h1>
                    <p className="mt-1 text-sm text-kg-muted">
                        Atur ketersediaan menu dan lihat hasil jualanmu hari ini.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setDialog({ menu: null })}
                    className="flex h-11 items-center gap-2 rounded-xl bg-kg-green px-5 text-sm font-semibold text-white transition hover:bg-kg-green-hover focus-visible:ring-2 focus-visible:ring-kg-green/50 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                    <Plus size={16} /> Tambah menu
                </button>
            </div>

            <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
                {/* Statistik */}
                <div className="grid grid-cols-3 gap-3 lg:col-start-1 lg:row-start-1 lg:gap-4">
                    {statCards.map((s) => (
                        <div key={s.label} className={card + ' p-4'}>
                            <p className="text-[11px] text-kg-muted">{s.label}</p>
                            <p className={'mt-2 text-2xl font-bold ' + s.color}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Ringkasan penjualan */}
                <section className={card + ' p-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:p-6'}>
                    <h2 className="text-lg font-bold">Ringkasan penjualan</h2>
                    <p className="text-[11px] text-kg-muted">Hari ini · {sales.date}</p>

                    <p className="mt-4 text-3xl font-bold text-kg-green">{rupiah(sales.revenue)}</p>
                    <p className="mt-1 border-b border-kg-line pb-4 text-[11px] text-kg-muted">
                        Total dari pesanan selesai & dibayar
                    </p>

                    <dl className="space-y-3 border-b border-kg-line py-4 text-xs">
                        <div className="flex justify-between">
                            <dt className="text-kg-muted">Pesanan dibayar</dt>
                            <dd className="font-semibold">{sales.count} pesanan</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-kg-muted">Rata-rata transaksi</dt>
                            <dd className="font-semibold">{rupiah(sales.average)}</dd>
                        </div>
                    </dl>

                    <h3 className="mt-4 text-xs font-semibold">Penjualan per jam</h3>
                    <div className="mt-4 flex h-36 items-end gap-3" role="img" aria-label="Grafik penjualan per jam">
                        {sales.hours.map((h) => (
                            <div key={h.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                                <div
                                    title={`${h.label}: ${rupiah(h.total)}`}
                                    className={
                                        'w-full rounded-md ' +
                                        (h.total > 0 && h.label === peakHour.label
                                            ? 'bg-kg-green'
                                            : 'bg-[#C9DFCF]')
                                    }
                                    style={{ height: `${Math.max((h.total / maxHour) * 100, 6)}%` }}
                                />
                                <span className="text-[10px] text-kg-muted">{h.label}</span>
                            </div>
                        ))}
                    </div>

                    <a
                        href="/pedagang/menu/rekap"
                        download
                        className="mt-6 flex h-11 items-center justify-center gap-2 rounded-xl bg-kg-page text-xs font-semibold ring-1 ring-kg-line transition hover:bg-kg-mint"
                    >
                        <Download size={14} className="text-kg-green" /> Unduh rekap harian
                    </a>
                </section>

                {/* Daftar menu */}
                <section className={card + ' p-4 lg:col-start-1 lg:row-start-2 lg:p-6'}>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-lg font-bold">Daftar menu</h2>
                        <label className="flex h-10 w-full items-center gap-2 rounded-lg bg-kg-page px-3 ring-1 ring-kg-line focus-within:ring-2 focus-within:ring-kg-green/40 sm:w-60">
                            <Search size={16} className="text-kg-muted" />
                            <input
                                type="search"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Cari menu..."
                                aria-label="Cari menu"
                                className="w-full bg-transparent text-xs outline-none"
                            />
                        </label>
                    </div>

                    {toggleError && (
                        <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                            {toggleError}
                        </p>
                    )}

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[480px] text-left text-xs">
                            <thead>
                                <tr className="bg-kg-page text-kg-muted">
                                    <th className="px-3 py-2.5 font-medium">Nama menu</th>
                                    <th className="px-3 py-2.5 font-medium">Harga</th>
                                    <th className="px-3 py-2.5 font-medium">Stok</th>
                                    <th className="px-3 py-2.5 font-medium">Status</th>
                                    <th className="px-3 py-2.5 text-center font-medium">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visible.map((m) => {
                                    const st = statusOf(m);
                                    return (
                                        <tr key={m.id} className="border-b border-kg-line last:border-0">
                                            <td className="px-3 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <div className="size-10 shrink-0 overflow-hidden rounded-lg bg-kg-mint">
                                                        <SafeImage src={m.image} className="size-full object-cover" />
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold">{m.name}</p>
                                                        <p className="text-[11px] text-kg-muted">{CATEGORY_LABEL[m.category]}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-3 py-3.5 font-medium">{rupiah(m.price)}</td>
                                            <td className="px-3 py-3.5 font-medium">{m.stock}</td>
                                            <td className="px-3 py-3.5">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        role="switch"
                                                        aria-checked={st.on}
                                                        aria-label={`Status ${m.name}`}
                                                        disabled={busyId === m.id}
                                                        onClick={() => toggle(m)}
                                                        className={
                                                            'relative h-5 w-9 shrink-0 rounded-full transition focus-visible:ring-2 focus-visible:ring-kg-green/40 focus-visible:outline-none disabled:opacity-60 ' +
                                                            (st.on ? 'bg-kg-green' : 'bg-[#D5DAD3]')
                                                        }
                                                    >
                                                        <span
                                                            className={
                                                                'absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform ' +
                                                                (st.on ? 'translate-x-4' : '')
                                                            }
                                                        />
                                                    </button>
                                                    <span className="text-[11px] text-kg-muted">{st.label}</span>
                                                </div>
                                            </td>
                                            <td className="px-3 py-3.5 text-center">
                                                <button
                                                    type="button"
                                                    onClick={() => setDialog({ menu: m })}
                                                    aria-label={`Ubah ${m.name}`}
                                                    className="inline-flex size-8 items-center justify-center rounded-lg ring-1 ring-kg-line hover:bg-kg-mint"
                                                >
                                                    <Pencil size={14} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => destroy(m)}
                                                    aria-label={`Hapus ${m.name}`}
                                                    className="ml-2 inline-flex size-8 items-center justify-center rounded-lg text-red-600 ring-1 ring-kg-line hover:bg-red-50"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {visible.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-3 py-8 text-center text-kg-muted">
                                            {menus.length === 0
                                                ? 'Belum ada menu. Klik "Tambah menu" untuk memulai.'
                                                : 'Tidak ada menu yang cocok.'}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <p className="mt-4 text-[11px] text-kg-muted">
                        Menampilkan {visible.length} dari {menus.length} menu
                    </p>
                </section>

                {/* Catatan */}
                <div className="rounded-2xl bg-kg-mint p-5 text-xs leading-relaxed text-kg-muted lg:col-start-1 lg:row-start-3">
                    <p className="font-semibold text-kg-green-dark">Stok berubah? Perbarui sebelum pesanan masuk.</p>
                    <p className="mt-1">
                        Menu dengan stok 0 ditandai habis agar tidak bisa dipesan mahasiswa.
                    </p>
                </div>
                <div className="rounded-2xl bg-kg-mint p-5 text-xs leading-relaxed text-kg-muted lg:col-start-2 lg:row-start-3">
                    <p className="font-semibold text-kg-green-dark">Rekap sederhana, lebih mudah.</p>
                    <p className="mt-1">Data contoh • Pembayaran tunai di gerai.</p>
                </div>
            </div>

            {dialog && (
                <MenuFormDialog
                    key={dialog.menu?.id ?? 'baru'}
                    menu={dialog.menu}
                    onClose={() => setDialog(null)}
                />
            )}
        </SidebarLayout>
    );
}

function MenuFormDialog({ menu, onClose }: { menu: MenuRow | null; onClose: () => void }) {
    const form = useForm({
        name: menu?.name ?? '',
        category: (menu?.category ?? 'makanan') as Category,
        price: menu ? String(menu.price) : '',
        stock: menu ? String(menu.stock) : '',
        unit: menu?.unit ?? 'porsi',
        prep_min: String(menu?.prep_min ?? 10),
        prep_max: String(menu?.prep_max ?? 15),
        photo: null as File | null,
        remove_photo: false,
        _method: menu ? 'put' : 'post',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        // Unggah foto butuh multipart: PUT dikirim lewat POST + _method
        form.post(menu ? `/pedagang/menu/${menu.id}` : '/pedagang/menu', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: onClose,
        });
    };

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-md font-sans">
                <DialogHeader>
                    <DialogTitle>{menu ? 'Ubah menu' : 'Tambah menu'}</DialogTitle>
                    <DialogDescription>
                        {menu
                            ? 'Perbarui harga, stok, atau estimasi masak.'
                            : 'Menu baru langsung tampil di katalog mahasiswa selama stoknya tersedia.'}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    <TextField
                        label="Nama menu"
                        name="name"
                        required
                        autoFocus
                        placeholder="Contoh: Nasi ayam geprek"
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        error={form.errors.name}
                    />

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <label htmlFor="category" className="text-xs font-semibold">
                                Kategori
                            </label>
                            <select
                                id="category"
                                className={inputClass}
                                value={form.data.category}
                                onChange={(e) => {
                                    const category = e.target.value as Category;
                                    form.setData((d) => ({
                                        ...d,
                                        category,
                                        unit: category === 'minuman' ? 'gelas' : 'porsi',
                                    }));
                                }}
                            >
                                {(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => (
                                    <option key={c} value={c}>
                                        {CATEGORY_LABEL[c]}
                                    </option>
                                ))}
                            </select>
                            <FieldError message={form.errors.category} />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="unit" className="text-xs font-semibold">
                                Satuan stok
                            </label>
                            <select
                                id="unit"
                                className={inputClass}
                                value={form.data.unit}
                                onChange={(e) => form.setData('unit', e.target.value)}
                            >
                                <option value="porsi">Porsi</option>
                                <option value="gelas">Gelas</option>
                            </select>
                            <FieldError message={form.errors.unit} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <TextField
                            label="Harga (Rp)"
                            name="price"
                            type="number"
                            inputMode="numeric"
                            min={500}
                            required
                            placeholder="15000"
                            value={form.data.price}
                            onChange={(e) => form.setData('price', e.target.value)}
                            error={form.errors.price}
                        />
                        <TextField
                            label="Stok"
                            name="stock"
                            type="number"
                            inputMode="numeric"
                            min={0}
                            required
                            placeholder="20"
                            value={form.data.stock}
                            onChange={(e) => form.setData('stock', e.target.value)}
                            error={form.errors.stock}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <TextField
                            label="Estimasi masak min. (menit)"
                            name="prep_min"
                            type="number"
                            inputMode="numeric"
                            min={1}
                            required
                            value={form.data.prep_min}
                            onChange={(e) => form.setData('prep_min', e.target.value)}
                            error={form.errors.prep_min}
                        />
                        <TextField
                            label="Estimasi masak maks. (menit)"
                            name="prep_max"
                            type="number"
                            inputMode="numeric"
                            min={1}
                            required
                            value={form.data.prep_max}
                            onChange={(e) => form.setData('prep_max', e.target.value)}
                            error={form.errors.prep_max}
                        />
                    </div>

                    <PhotoField
                        current={menu?.image ?? null}
                        file={form.data.photo}
                        removed={form.data.remove_photo}
                        onFile={(f) => form.setData((d) => ({ ...d, photo: f, remove_photo: false }))}
                        onRemove={(v) => form.setData((d) => ({ ...d, remove_photo: v, photo: v ? null : d.photo }))}
                        error={form.errors.photo}
                    />

                    <DialogFooter className="gap-2 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="h-11 rounded-xl px-5 text-sm font-semibold ring-1 ring-kg-line hover:bg-kg-page"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="h-11 rounded-xl bg-kg-green px-6 text-sm font-semibold text-white hover:bg-kg-green-hover disabled:opacity-70"
                        >
                            {form.processing ? 'Menyimpan…' : 'Simpan menu'}
                        </button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function PhotoField({
    current,
    file,
    removed,
    onFile,
    onRemove,
    error,
}: {
    current: string | null;
    file: File | null;
    removed: boolean;
    onFile: (f: File | null) => void;
    onRemove: (v: boolean) => void;
    error?: string;
}) {
    const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
    useEffect(() => () => (preview ? URL.revokeObjectURL(preview) : undefined), [preview]);

    const shown = preview ?? (removed ? null : current);

    return (
        <div className="space-y-2">
            <p className="text-xs font-semibold">Foto menu (opsional)</p>
            <div className="flex items-center gap-4">
                <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-kg-mint text-kg-green">
                    {shown ? (
                        <img src={shown} alt="" className="size-full object-cover" />
                    ) : (
                        <ImagePlus size={20} />
                    )}
                </div>
                <div className="space-y-1.5">
                    <label className="inline-flex h-9 cursor-pointer items-center rounded-lg px-3 text-xs font-semibold ring-1 ring-kg-line hover:bg-kg-mint">
                        {shown ? 'Ganti foto' : 'Pilih foto'}
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            onChange={(e) => onFile(e.target.files?.[0] ?? null)}
                        />
                    </label>
                    {(current || file) && !removed && (
                        <button
                            type="button"
                            onClick={() => onRemove(true)}
                            className="block text-[11px] font-semibold text-red-600 hover:underline"
                        >
                            Hapus foto
                        </button>
                    )}
                    <p className="text-[11px] text-kg-muted">JPG, PNG, atau WebP, maksimal 2 MB.</p>
                </div>
            </div>
            <FieldError message={error} />
        </div>
    );
}
