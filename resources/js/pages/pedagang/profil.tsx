import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { FieldError, TextField, inputClass } from '@/components/kango/form-field';
import StallStatusToggle from '@/components/kango/stall-status-toggle';
import { MENU_TYPES } from '@/lib/kango';
import { merchantNav } from '@/layouts/kango/merchant-nav';
import SidebarLayout from '@/layouts/kango/sidebar-layout';

type Props = {
    stall: {
        name: string;
        location: string;
        is_open: boolean;
        menu_type: string;
        description: string | null;
        opens_at: string | null;
        closes_at: string | null;
    };
};

export default function Profil({ stall }: Props) {
    const form = useForm({
        name: stall.name,
        menu_type: stall.menu_type,
        description: stall.description ?? '',
        opens_at: stall.opens_at ?? '',
        closes_at: stall.closes_at ?? '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.put('/pedagang/profil', { preserveScroll: true });
    };

    return (
        <SidebarLayout
            brandSub="Ruang pedagang"
            nav={merchantNav('profil')}
            heading={stall.name}
            subheading="Kantin UNPER / Profil gerai"
            badge={<StallStatusToggle isOpen={stall.is_open} />}
            help={{ title: 'Baru pakai KanGO?', body: 'Lihat panduan singkat untuk mulai berjualan.', action: 'Buka panduan →' }}
            account={{ name: stall.name, sub: `Gerai ${stall.location} · Pedagang` }}
        >
            <Head title="Profil gerai" />

            <div className="mx-auto max-w-2xl">
                <header className="mb-6">
                    <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Profil gerai</h1>
                    <p className="mt-1 text-sm text-kg-muted">
                        Informasi ini tampil untuk mahasiswa saat memesan dari gerai kamu.
                    </p>
                </header>

                <form onSubmit={submit} className="space-y-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-kg-line lg:p-6">
                    <TextField
                        label="Nama gerai"
                        name="name"
                        required
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        error={form.errors.name}
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <label htmlFor="location" className="text-xs font-semibold">
                                Lokasi gerai
                            </label>
                            <input id="location" value={`Kantin UNPER · ${stall.location}`} readOnly disabled className={inputClass} />
                            <p className="text-[11px] text-kg-muted">Untuk mengubah lokasi, hubungi admin kantin.</p>
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="menu_type" className="text-xs font-semibold">
                                Jenis menu
                            </label>
                            <select
                                id="menu_type"
                                className={inputClass}
                                value={form.data.menu_type}
                                onChange={(e) => form.setData('menu_type', e.target.value)}
                            >
                                {MENU_TYPES.map((t) => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </select>
                            <FieldError message={form.errors.menu_type} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="description" className="text-xs font-semibold">
                            Deskripsi singkat
                        </label>
                        <textarea
                            id="description"
                            rows={2}
                            maxLength={160}
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                            placeholder="Contoh: Ayam geprek dan minuman segar favorit anak kampus."
                            className="w-full resize-none rounded-xl border border-kg-line bg-white px-4 py-3 text-sm outline-none placeholder:text-[#8A948D] focus:border-kg-green focus:ring-2 focus:ring-kg-green/25"
                        />
                        <FieldError message={form.errors.description} />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <TextField
                            label="Jam buka"
                            name="opens_at"
                            type="time"
                            value={form.data.opens_at}
                            onChange={(e) => form.setData('opens_at', e.target.value)}
                            error={form.errors.opens_at}
                        />
                        <TextField
                            label="Jam tutup"
                            name="closes_at"
                            type="time"
                            value={form.data.closes_at}
                            onChange={(e) => form.setData('closes_at', e.target.value)}
                            error={form.errors.closes_at}
                        />
                    </div>
                    <p className="-mt-2 text-[11px] text-kg-muted">
                        Jam operasional hanya informasi untuk mahasiswa. Buka dan tutup gerai tetap diatur lewat tombol di
                        pojok kanan atas.
                    </p>

                    <div className="flex items-center gap-4 pt-2">
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="h-11 rounded-xl bg-kg-green px-6 text-sm font-semibold text-white hover:bg-kg-green-hover disabled:opacity-70"
                        >
                            {form.processing ? 'Menyimpan…' : 'Simpan perubahan'}
                        </button>
                        {form.recentlySuccessful && <p className="text-xs font-medium text-kg-green">Tersimpan ✓</p>}
                    </div>
                </form>
            </div>
        </SidebarLayout>
    );
}
