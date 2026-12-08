import { Form, Head, Link } from '@inertiajs/react';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import AuthShell from '@/components/kango/auth-shell';
import { FieldError, PasswordField, TextField, inputClass } from '@/components/kango/form-field';
import { MENU_TYPES } from '@/lib/kango';

export default function RegisterPedagang() {
    return (
        <AuthShell
            mobileTitle="Daftar pedagang"
            desktopTitle="Daftarkan gerai kamu"
            subtitle="Ajukan gerai untuk berjualan di kantin kampus. Admin akan meninjau pendaftaranmu."
        >
            <Head title="Daftar pedagang" />

            <Form
                action="/daftar-pedagang"
                method="post"
                resetOnSuccess={['password', 'password_confirmation']}
                disableWhileProcessing
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <TextField
                            label="Nama pedagang"
                            name="owner_name"
                            required
                            autoFocus
                            autoComplete="name"
                            placeholder="Nama pemilik gerai"
                            error={errors.owner_name}
                        />
                        <TextField
                            label="Email"
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            placeholder="nama@email.com"
                            error={errors.email}
                        />
                        <TextField
                            label="Nama gerai"
                            name="stall_name"
                            required
                            placeholder="Contoh: Warung Teh Rina"
                            error={errors.stall_name}
                        />

                        <div className="grid grid-cols-2 gap-3">
                            <TextField
                                label="Lokasi gerai"
                                name="location_code"
                                required
                                maxLength={3}
                                placeholder="A03"
                                error={errors.location_code}
                            />
                            <div className="space-y-2">
                                <label htmlFor="menu_type" className="text-xs font-semibold">
                                    Jenis menu
                                </label>
                                <select id="menu_type" name="menu_type" className={inputClass} defaultValue={MENU_TYPES[0]}>
                                    {MENU_TYPES.map((t) => (
                                        <option key={t} value={t}>
                                            {t}
                                        </option>
                                    ))}
                                </select>
                                <FieldError message={errors.menu_type} />
                            </div>
                        </div>

                        <PasswordField
                            label="Kata sandi"
                            name="password"
                            required
                            autoComplete="new-password"
                            placeholder="Buat kata sandi"
                            error={errors.password}
                        />
                        <PasswordField
                            label="Ulangi kata sandi"
                            name="password_confirmation"
                            required
                            autoComplete="new-password"
                            placeholder="Ketik ulang kata sandi"
                            error={errors.password_confirmation}
                        />

                        <button
                            type="submit"
                            disabled={processing}
                            className="flex h-12 w-full items-center justify-between rounded-xl bg-kg-green px-5 text-sm font-semibold text-white transition hover:bg-kg-green-hover focus-visible:ring-2 focus-visible:ring-kg-green/50 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-70"
                        >
                            <span className="w-5" aria-hidden />
                            <span>Ajukan gerai</span>
                            {processing ? <LoaderCircle size={18} className="animate-spin" /> : <ArrowRight size={18} />}
                        </button>
                    </>
                )}
            </Form>

            <p className="mt-6 text-center text-sm text-kg-muted">
                Sudah punya akun?{' '}
                <Link href="/login" className="font-semibold text-kg-green hover:underline">
                    Masuk
                </Link>
            </p>
        </AuthShell>
    );
}
