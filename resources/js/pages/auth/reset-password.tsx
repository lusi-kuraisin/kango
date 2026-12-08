import { Form, Head } from '@inertiajs/react';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import AuthShell from '@/components/kango/auth-shell';
import { PasswordField, TextField } from '@/components/kango/form-field';

type Props = { token: string; email: string };

export default function ResetPassword({ token, email }: Props) {
    return (
        <AuthShell
            mobileTitle="Kata sandi baru"
            desktopTitle="Buat kata sandi baru"
            subtitle="Pilih kata sandi baru untuk akun KanGO-mu."
        >
            <Head title="Kata sandi baru" />

            <Form
                action="/reset-password"
                method="post"
                transform={(data) => ({ ...data, token, email })}
                resetOnSuccess={['password', 'password_confirmation']}
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <TextField label="Email" name="email_display" type="email" value={email} readOnly disabled />
                        {errors.email && (
                            <p role="alert" className="-mt-3 text-xs font-medium text-red-600">
                                {errors.email}
                            </p>
                        )}
                        <PasswordField
                            label="Kata sandi baru"
                            name="password"
                            required
                            autoFocus
                            autoComplete="new-password"
                            placeholder="Kata sandi baru"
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
                            <span>Simpan kata sandi baru</span>
                            {processing ? <LoaderCircle size={18} className="animate-spin" /> : <ArrowRight size={18} />}
                        </button>
                    </>
                )}
            </Form>
        </AuthShell>
    );
}
