import { Form, Head, Link } from "@inertiajs/react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { useState } from "react";
import AuthShell from "@/components/kango/auth-shell";
import {
    FieldError,
    PasswordField,
    TextField,
} from "@/components/kango/form-field";
import { register } from "@/routes";
import { store } from "@/routes/login";
import { request } from "@/routes/password";

type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};

const ROLES = [
    { value: "mahasiswa", label: "Mahasiswa" },
    { value: "pedagang", label: "Pedagang" },
    { value: "admin", label: "Admin" },
] as const;

type Role = (typeof ROLES)[number]["value"];

export default function Login({
    status,
    canResetPassword,
    canRegister,
}: Props) {
    const [role, setRole] = useState<Role>("mahasiswa");

    return (
        <AuthShell
            mobileTitle="Selamat datang"
            desktopTitle="Selamat datang kembali"
            subtitle="Masuk untuk melanjutkan aktivitas di KanGO."
        >
            <Head title="Masuk" />

            {status && (
                <div className="mb-5 rounded-lg bg-kg-mint px-4 py-3 text-sm font-medium text-kg-green-dark">
                    {status}
                </div>
            )}

            <Form
                {...store.form()}
                resetOnSuccess={["password"]}
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <fieldset className="space-y-2">
                            <legend className="mb-2 text-xs font-semibold">
                                Saya masuk sebagai
                            </legend>
                            <input type="hidden" name="role" value={role} />
                            <div
                                role="tablist"
                                aria-label="Peran pengguna"
                                className="grid grid-cols-3 gap-1 rounded-xl border border-kg-line bg-white p-1 lg:bg-[#F2F5F1]"
                            >
                                {ROLES.map((r) => {
                                    const active = role === r.value;
                                    return (
                                        <button
                                            key={r.value}
                                            type="button"
                                            role="tab"
                                            aria-selected={active}
                                            onClick={() => setRole(r.value)}
                                            className={
                                                "h-9 rounded-lg text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-kg-green/40 focus-visible:outline-none " +
                                                (active
                                                    ? "bg-white font-semibold text-kg-green shadow-sm ring-1 ring-kg-green/30 lg:ring-0"
                                                    : "text-kg-muted hover:text-kg-ink")
                                            }
                                        >
                                            {r.label}
                                        </button>
                                    );
                                })}
                            </div>
                            <FieldError message={errors.role} />
                        </fieldset>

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

                        <PasswordField
                            label="Kata sandi"
                            name="password"
                            required
                            autoComplete="current-password"
                            placeholder="Masukkan kata sandi"
                            error={errors.password}
                        >
                            {canResetPassword && (
                                <div className="text-right">
                                    <Link
                                        href={request()}
                                        className="text-xs font-semibold text-kg-green hover:underline"
                                    >
                                        Lupa kata sandi?
                                    </Link>
                                </div>
                            )}
                        </PasswordField>

                        <button
                            type="submit"
                            disabled={processing}
                            className="flex h-12 w-full items-center justify-between rounded-xl bg-kg-green px-5 text-sm font-semibold text-white transition hover:bg-kg-green-hover focus-visible:ring-2 focus-visible:ring-kg-green/50 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-70"
                        >
                            <span className="w-5" aria-hidden />
                            <span>Masuk ke KanGO</span>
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

            {canRegister && (
                <p className="mt-6 text-center text-sm text-kg-muted">
                    Belum punya akun?{" "}
                    <Link
                        href={register()}
                        className="font-semibold text-kg-green hover:underline"
                    >
                        Daftar sebagai mahasiswa
                    </Link>
                </p>
            )}
            <p className="mt-3 text-center text-sm text-kg-muted">
                Punya kantin?{" "}
                <Link
                    href="/daftar-pedagang"
                    className="font-semibold text-kg-green hover:underline"
                >
                    Daftar sebagai pedagang
                </Link>
            </p>
        </AuthShell>
    );
}
