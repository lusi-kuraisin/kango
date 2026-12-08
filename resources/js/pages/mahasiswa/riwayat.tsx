import { Head, Link, usePoll } from "@inertiajs/react";
import { ChevronRight } from "lucide-react";
import StudentLayout from "@/layouts/kango/student-layout";
import { rupiah } from "@/lib/format";
import type { OrderSummary } from "@/types/kango";

const STATUS: Record<OrderSummary["status"], { label: string; style: string }> =
    {
        baru: {
            label: "Menunggu konfirmasi",
            style: "bg-[#FCEBD0] text-[#8A5A12]",
        },
        diproses: {
            label: "Sedang dimasak",
            style: "bg-[#E1EBF6] text-[#2F5A8A]",
        },
        siap: { label: "Siap diambil", style: "bg-kg-green text-white" },
        selesai: { label: "Selesai", style: "bg-kg-mint text-kg-green-dark" },
        dibatalkan: { label: "Dibatalkan", style: "bg-red-50 text-red-700" },
    };

type Props = { active: OrderSummary[]; history: OrderSummary[] };

export default function Riwayat({ active, history }: Props) {
    usePoll(
        10_000,
        { only: ["active", "history"] },
        { autoStart: active.length > 0 },
    );

    return (
        <StudentLayout mobileTitle="Pesanan saya" backHref="/menu">
            <Head title="Pesanan saya" />

            <div className="mx-auto max-w-2xl">
                <header className="mb-6">
                    <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">
                        Pesanan saya
                    </h1>
                    <p className="mt-1 text-sm text-kg-muted">
                        Pantau pesanan yang sedang berjalan dan lihat riwayatmu.
                    </p>
                </header>

                {active.length === 0 && history.length === 0 && (
                    <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-kg-line">
                        <h2 className="text-lg font-bold">Belum ada pesanan</h2>
                        <p className="mt-2 text-sm text-kg-muted">
                            Pesanan yang kamu buat akan muncul di sini.
                        </p>
                        <Link
                            href="/menu"
                            className="mt-5 inline-flex h-11 items-center rounded-xl bg-kg-green px-5 text-sm font-semibold text-white hover:bg-kg-green-hover"
                        >
                            Jelajahi menu
                        </Link>
                    </div>
                )}

                {active.length > 0 && (
                    <Section title="Sedang berjalan" orders={active} />
                )}
                {history.length > 0 && (
                    <Section title="Riwayat" orders={history} />
                )}
            </div>
        </StudentLayout>
    );
}

function Section({ title, orders }: { title: string; orders: OrderSummary[] }) {
    return (
        <section className="mb-8">
            <h2 className="mb-3 text-sm font-bold">{title}</h2>
            <ul className="space-y-3">
                {orders.map((o) => (
                    <li key={o.id}>
                        <Link
                            href={`/pesanan/${o.id}`}
                            className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-kg-line transition hover:ring-kg-green/40"
                        >
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-sm font-bold">
                                        #{o.code}
                                    </p>
                                    <span
                                        className={
                                            "rounded-full px-2.5 py-0.5 text-[10px] font-semibold " +
                                            STATUS[o.status].style
                                        }
                                    >
                                        {STATUS[o.status].label}
                                    </span>
                                </div>
                                <p className="mt-1 text-[11px] text-kg-muted">
                                    {o.stall.name} · Gerai {o.stall.location} ·{" "}
                                    {o.date}
                                </p>
                                <p className="mt-2 truncate text-xs">
                                    {o.summary}
                                </p>
                            </div>
                            <p
                                className={
                                    "text-sm font-bold " +
                                    (o.status === "dibatalkan"
                                        ? "text-kg-muted line-through"
                                        : "text-kg-green")
                                }
                            >
                                {rupiah(o.total)}
                            </p>
                            <ChevronRight
                                size={16}
                                className="shrink-0 text-kg-muted"
                            />
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
