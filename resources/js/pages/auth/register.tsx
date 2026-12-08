import { Form, Head, Link } from '@inertiajs/react';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import AuthShell from '@/components/kango/auth-shell';
import { PasswordField, TextField } from '@/components/kango/form-field';
import { login } from '@/routes';
import { store } from '@/routes/register';

export default function Register() {
    return (
        <AuthShell
            mobileTitle="Buat akun"
            desktopTitle="Buat akun mahasiswa"
            subtitle="Daftar untuk mulai memesan makanan dan minuman di kantin kampus."
        >
            <Head title="Daftar" />

            <Form
                {...store.form()}
                resetOnSuccess={['password', 'password_confirmation']}
                disableWhileProcessing
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <TextField
                            label="Nama lengkap"
                            name="name"
                            required
                            autoFocus
                            autoComplete="name"
                            placeholder="Nama lengkap kamu"
                            error={errors.name}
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
                            <span>Daftar ke KanGO</span>
                            {processing ? (
                                <LoaderCircle
                                    size={18}
                                    className="animate-spin"
                                />
                            ) : (
                                <ArrowRight size={18} />
                            )}
                        </button>
                    </>
                )}
            </Form>

            <p className="mt-6 text-center text-sm text-kg-muted">
                Sudah punya akun?{' '}
                <Link
                    href={login()}
                    className="font-semibold text-kg-green hover:underline"
                >
                    Masuk
                </Link>
            </p>
            <p className="mt-3 text-center text-sm text-kg-muted">
                Punya kantin?{' '}
                <Link href="/daftar-pedagang" className="font-semibold text-kg-green hover:underline">
                    Daftar sebagai pedagang
                </Link>
            </p>
        </AuthShell>
    );
}
