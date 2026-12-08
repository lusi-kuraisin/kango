import type { ReactNode } from "react";

const STEPS = ["Pilih menu", "Tunggu", "Ambil"];

type Props = {
    mobileTitle: string;
    desktopTitle: string;
    subtitle: string;
    children: ReactNode;
};

/** Kerangka halaman login & register: split-screen di desktop, satu kolom di mobile. */
export default function AuthShell({
    mobileTitle,
    desktopTitle,
    subtitle,
    children,
}: Props) {
    return (
        <div className="min-h-screen font-sans text-kg-ink lg:grid lg:grid-cols-2">
            {/* Panel kiri (desktop saja) */}
            <aside className="hidden flex-col justify-between bg-kg-green p-10 text-white lg:flex xl:p-14">
                <div className="space-y-10">
                    <p className="text-2xl font-bold tracking-tight">KanGO</p>

                    <div className="space-y-5">
                        <p className="text-[11px] font-medium tracking-wide text-white/80 uppercase">
                            Kantin kampus, lebih praktis
                        </p>
                        <h1 className="text-4xl leading-tight font-bold xl:text-5xl">
                            Jeda sebentar.
                            <br />
                            Nikmatnya panjang.
                        </h1>
                        <p className="max-w-sm text-sm leading-relaxed text-white/85">
                            Dari layar ke meja makan. Pesan menu favoritmu dan
                            ambil langsung saat sudah siap.
                        </p>
                    </div>

                    {/* Taruh foto di public/images/login-hero.jpg */}
                    <div className="aspect-16/10 w-full overflow-hidden rounded-2xl bg-kg-green-dark">
                        <img
                            src="/images/login-hero.png"
                            alt="Hidangan kantin KanGO"
                            className="h-full w-full object-cover"
                        />
                    </div>

                    <ol className="flex gap-6 text-xs text-white/85">
                        {STEPS.map((step, i) => (
                            <li key={step} className="flex gap-2">
                                <span className="text-white/60">
                                    {String(i + 1).padStart(2, "0")}
                                </span>
                                {step}
                            </li>
                        ))}
                    </ol>
                </div>

                <p className="text-xs text-white/70">
                    Universitas Perjuangan Tasikmalaya
                </p>
            </aside>

            {/* Panel kanan / mobile */}
            <main className="flex min-h-screen flex-col bg-[#DDD8CB] px-5 py-8 sm:px-8 lg:min-h-0 lg:items-center lg:justify-center lg:bg-white lg:px-12 xl:px-20">
                <div className="mx-auto flex w-full max-w-md flex-1 flex-col lg:max-w-110 lg:flex-none">
                    <p className="mb-10 text-3xl font-bold tracking-tight text-kg-green lg:hidden">
                        KanGO
                    </p>

                    <header className="mb-7 space-y-2">
                        <h2 className="text-3xl font-bold tracking-tight text-kg-green-dark lg:text-[28px] lg:text-kg-ink">
                            <span className="lg:hidden">{mobileTitle}</span>
                            <span className="hidden lg:inline">
                                {desktopTitle}
                            </span>
                        </h2>
                        <p className="text-sm text-kg-muted">{subtitle}</p>
                    </header>

                    {children}

                    <div className="mt-auto space-y-4 pt-10 text-[11px] leading-relaxed text-[#6B766F] lg:mt-12 lg:pt-0">
                        <p>
                            Dengan masuk, kamu menyetujui ketentuan penggunaan
                            dan kebijakan privasi KanGO.
                        </p>
                        <p className="lg:text-right">
                            Rancangan awal • Konten dan transaksi menggunakan
                            data contoh
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
