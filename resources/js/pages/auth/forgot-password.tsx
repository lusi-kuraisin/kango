import { Form, Head, Link } from '@inertiajs/react';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import AuthShell from '@/components/kango/auth-shell';
import { TextField } from '@/components/kango/form-field';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <AuthShell
            mobileTitle="Lupa kata sandi"
            desktopTitle="Lupa kata sandi?"
            subtitle="Masukkan email akunmu. Kami kirim tautan untuk membuat kata sandi baru."
        >
            <Head title="Lupa kata sandi" />

            {status && (
                <div className="mb-5 rounded-lg bg-kg-mint px-4 py-3 text-sm font-medium text-kg-green-dark">
                    {status}
                </div>
            )}

            <Form action="/forgot-password" method="post" className="flex flex-col gap-5">
                {({ processing, errors }) => (
                    <>
                        <TextField
                            label="Email"
                            name="email"
                            type="email"
                            required
                            autoFocus
                            autoComplete="email"
                            placeholder="nama@email.com"
                            error={errors.email}
                        />
                        <button
                            type="submit"
                            disabled={processing}
                            className="flex h-12 w-full items-center justify-between rounded-xl bg-kg-green px-5 text-sm font-semibold text-white transition hover:bg-kg-green-hover focus-visible:ring-2 focus-visible:ring-kg-green/50 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-70"
                        >
                            <span className="w-5" aria-hidden />
                            <span>Kirim tautan reset</span>
                            {processing ? <LoaderCircle size={18} className="animate-spin" /> : <ArrowRight size={18} />}
                        </button>
                    </>
                )}
            </Form>

            <p className="mt-6 text-center text-sm text-kg-muted">
                Ingat kata sandimu?{' '}
                <Link href="/login" className="font-semibold text-kg-green hover:underline">
                    Kembali masuk
                </Link>
            </p>
        </AuthShell>
    );
}
