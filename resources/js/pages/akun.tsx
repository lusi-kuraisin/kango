import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { PasswordField, TextField } from '@/components/kango/form-field';
import StallStatusToggle from '@/components/kango/stall-status-toggle';
import { adminNav } from '@/layouts/kango/admin-nav';
import { merchantNav } from '@/layouts/kango/merchant-nav';
import SidebarLayout from '@/layouts/kango/sidebar-layout';
import StudentLayout from '@/layouts/kango/student-layout';

type Role = 'mahasiswa' | 'pedagang' | 'admin';

type Props = {
    account: { name: string; email: string; role: Role; joined: string };
    stall: { name: string; location: string; is_open: boolean } | null;
};

const ROLE_LABEL: Record<Role, string> = { mahasiswa: 'Mahasiswa', pedagang: 'Pedagang', admin: 'Admin' };
const card = 'rounded-2xl bg-white p-5 shadow-sm ring-1 ring-kg-line lg:p-6';

export default function Akun({ account, stall }: Props) {
    const content = <AccountForms account={account} />;
    const help = { title: 'Baru pakai KanGO?', body: 'Lihat panduan singkat untuk mulai berjualan.', action: 'Buka panduan →' };

    if (account.role === 'mahasiswa') {
        return (
            <StudentLayout mobileTitle="Akun saya" backHref="/menu">
                <Head title="Akun saya" />
                {content}
            </StudentLayout>
        );
    }

    if (account.role === 'admin') {
        return (
            <SidebarLayout
                brandSub="Admin kantin"
                nav={adminNav('none')}
                heading="Administrasi kantin"
                subheading="Pengaturan akun"
                badge={
                    <span className="rounded-full bg-kg-mint px-4 py-1.5 text-xs font-semibold text-kg-green-dark">
                        Akses admin
                    </span>
                }
                help={{ title: 'Kantin yang tertata, layanan lebih baik.', body: 'Verifikasi data gerai sebelum memberi akses.' }}
                account={{ name: account.name, sub: 'Admin kantin' }}
            >
                <Head title="Akun saya" />
                {content}
            </SidebarLayout>
        );
    }

    // Pedagang dengan gerai aktif
    if (stall) {
        return (
            <SidebarLayout
                brandSub="Ruang pedagang"
                nav={merchantNav('none')}
                heading={stall.name}
                subheading="Kantin UNPER / Akun"
                badge={<StallStatusToggle isOpen={stall.is_open} />}
                help={help}
                account={{ name: stall.name, sub: `Gerai ${stall.location} · Pedagang` }}
            >
                <Head title="Akun saya" />
                {content}
            </SidebarLayout>
        );
    }

    // Pedagang yang gerainya belum aktif
    return (
        <Shell>
            <Head title="Akun saya" />
            {content}
        </Shell>
    );
}

function Shell({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-[#EAE4E1] px-5 py-10 font-sans text-kg-ink lg:bg-kg-page">
            <div className="mx-auto max-w-2xl">
                <div className="mb-8 flex items-center justify-between">
                    <p className="text-3xl font-bold tracking-tight text-kg-green">KanGO</p>
                    <Link href="/pedagang/status" className="text-xs font-semibold text-kg-green-dark hover:underline">
                        Kembali
                    </Link>
                </div>
                {children}
            </div>
        </div>
    );
}

function AccountForms({ account }: { account: Props['account'] }) {
    const profile = useForm({ name: account.name });
    const password = useForm({ current_password: '', password: '', password_confirmation: '' });

    const saveProfile = (e: FormEvent) => {
        e.preventDefault();
        profile.patch('/akun', { preserveScroll: true });
    };

    const savePassword = (e: FormEvent) => {
        e.preventDefault();
        password.put('/akun/password', { preserveScroll: true, onSuccess: () => password.reset() });
    };

    return (
        <div className="mx-auto max-w-2xl space-y-5">
            <header>
                <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Akun saya</h1>
                <p className="mt-1 text-sm text-kg-muted">
                    {ROLE_LABEL[account.role]} · bergabung sejak {account.joined}
                </p>
            </header>

            <form onSubmit={saveProfile} className={card + ' space-y-5'}>
                <h2 className="text-lg font-bold">Profil</h2>
                <TextField
                    label="Nama"
                    name="name"
                    required
                    value={profile.data.name}
                    onChange={(e) => profile.setData('name', e.target.value)}
                    error={profile.errors.name}
                />
                <div className="space-y-2">
                    <TextField label="Email" name="email" type="email" value={account.email} readOnly disabled />
                    <p className="text-[11px] text-kg-muted">Email dipakai untuk masuk dan tidak bisa diubah.</p>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        type="submit"
                        disabled={profile.processing}
                        className="h-11 rounded-xl bg-kg-green px-6 text-sm font-semibold text-white hover:bg-kg-green-hover disabled:opacity-70"
                    >
                        {profile.processing ? 'Menyimpan…' : 'Simpan profil'}
                    </button>
                    {profile.recentlySuccessful && <p className="text-xs font-medium text-kg-green">Tersimpan ✓</p>}
                </div>
            </form>

            <form onSubmit={savePassword} className={card + ' space-y-5'}>
                <h2 className="text-lg font-bold">Ganti kata sandi</h2>
                <PasswordField
                    label="Kata sandi saat ini"
                    name="current_password"
                    required
                    autoComplete="current-password"
                    value={password.data.current_password}
                    onChange={(e) => password.setData('current_password', e.target.value)}
                    error={password.errors.current_password}
                />
                <PasswordField
                    label="Kata sandi baru"
                    name="password"
                    required
                    autoComplete="new-password"
                    value={password.data.password}
                    onChange={(e) => password.setData('password', e.target.value)}
                    error={password.errors.password}
                />
                <PasswordField
                    label="Ulangi kata sandi baru"
                    name="password_confirmation"
                    required
                    autoComplete="new-password"
                    value={password.data.password_confirmation}
                    onChange={(e) => password.setData('password_confirmation', e.target.value)}
                    error={password.errors.password_confirmation}
                />
                <div className="flex items-center gap-4">
                    <button
                        type="submit"
                        disabled={password.processing}
                        className="h-11 rounded-xl bg-kg-green px-6 text-sm font-semibold text-white hover:bg-kg-green-hover disabled:opacity-70"
                    >
                        {password.processing ? 'Menyimpan…' : 'Ganti kata sandi'}
                    </button>
                    {password.recentlySuccessful && <p className="text-xs font-medium text-kg-green">Kata sandi diganti ✓</p>}
                </div>
            </form>

            <button
                type="button"
                onClick={() => router.post('/logout')}
                className="h-11 w-full rounded-xl text-sm font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50"
            >
                Keluar dari akun
            </button>
        </div>
    );
}
