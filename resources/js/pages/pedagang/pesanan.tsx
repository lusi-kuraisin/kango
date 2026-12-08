import { Head, router, usePoll } from "@inertiajs/react";
import { ArrowRight, Check, CircleHelp } from "lucide-react";
import { useState } from "react";
import { merchantNav } from "@/layouts/kango/merchant-nav";
import RejectOrderDialog from "@/components/kango/reject-order-dialog";
import StallStatusToggle from "@/components/kango/stall-status-toggle";
import SidebarLayout from "@/layouts/kango/sidebar-layout";
import { rupiah } from "@/lib/format";
import type { OrderCard, OrderStatus } from "@/types/kango";

type Props = {
    stall: { name: string; location: string; is_open: boolean };
    stats: { total: number; active: number; done: number; revenue: number };
    orders: Record<OrderStatus, OrderCard[]>;
    today: string;
    updatedAt: string;
};

const COLUMNS: {
    key: OrderStatus;
    title: string;
    header: string;
    action: string;
    solid: boolean;
}[] = [
    {
        key: "baru",
        title: "Baru masuk",
        header: "bg-[#FCEBD0] text-[#8A5A12]",
        action: "Terima pesanan",
        solid: true,
    },
    {
        key: "diproses",
        title: "Sedang dimasak",
        header: "bg-[#E1EBF6] text-[#2F5A8A]",
        action: "Tandai siap diambil",
        solid: true,
    },
    {
        key: "siap",
        title: "Siap diambil",
        header: "bg-[#DDEEE2] text-kg-green-dark",
        action: "Konfirmasi diambil",
        solid: false,
    },
];

export default function Pesanan({
    stall,
    stats,
    orders,
    today,
    updatedAt,
}: Props) {
    const [busy, setBusy] = useState<number | null>(null);
    const [rejecting, setRejecting] = useState<OrderCard | null>(null);

    usePoll(10_000, { only: ["stats", "orders", "updatedAt"] });

    const advance = (id: number) => {
        setBusy(id);
        router.patch(
            `/pedagang/pesanan/${id}/status`,
            {},
            { preserveScroll: true, onFinish: () => setBusy(null) },
        );
    };

    const statCards = [
        {
            label: "Pesanan hari ini",
            value: String(stats.total),
            note: "Seluruh pesanan masuk",
            accent: false,
        },
        {
            label: "Pesanan aktif",
            value: String(stats.active),
            note: "Perlu ditindaklanjuti",
            accent: true,
        },
        {
            label: "Selesai diambil",
            value: String(stats.done),
            note: "Pesanan terselesaikan",
            accent: false,
        },
        {
            label: "Penjualan hari ini",
            value: rupiah(stats.revenue),
            note: "Dari pesanan yang dibayar",
            accent: false,
        },
    ];

    return (
        <SidebarLayout
            brandSub="Ruang pedagang"
            nav={merchantNav("pesanan")}
            heading={stall.name}
            subheading="Kantin UNPER / Pesanan"
            badge={<StallStatusToggle isOpen={stall.is_open} />}
            help={{
                title: "Baru pakai KanGO?",
                body: "Lihat panduan singkat untuk mulai berjualan.",
                action: "Buka panduan →",
            }}
            account={{
                name: stall.name,
                sub: `Gerai ${stall.location} · Pedagang`,
            }}
        >
            <Head title="Pesanan hari ini" />

            <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">
                        Pesanan hari ini
                    </h1>
                    <p className="mt-1 text-sm text-kg-muted">
                        Kelola pesanan masuk dan beri kabar saat makanan siap.
                    </p>
                </div>
                <p className="text-xs text-kg-muted">{today} · Data contoh</p>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                {statCards.map((s) => (
                    <div
                        key={s.label}
                        className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-kg-line"
                    >
                        <p className="text-[11px] text-kg-muted">{s.label}</p>
                        <p
                            className={
                                "my-1 text-2xl font-bold " +
                                (s.accent ? "text-kg-green" : "")
                            }
                        >
                            {s.value}
                        </p>
                        <p className="text-[11px] text-kg-muted">{s.note}</p>
                    </div>
                ))}
            </div>

            <div className="mb-8 flex items-center gap-3 rounded-xl bg-kg-mint px-4 py-3 text-xs text-kg-green-dark">
                <CircleHelp size={16} className="shrink-0" />
                Terima pesanan baru → Siapkan makanan → Tandai siap diambil →
                Konfirmasi pengambilan.
            </div>

            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold">Antrean pesanan</h2>
                <p className="text-[11px] text-kg-muted">
                    Diperbarui {updatedAt} · Sinkronisasi aktif
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {COLUMNS.map((col) => {
                    const list = orders[col.key];
                    return (
                        <section
                            key={col.key}
                            className={
                                "rounded-2xl bg-white/60 p-3 ring-1 ring-kg-line " +
                                (col.key === "siap"
                                    ? "sm:col-span-2 lg:col-span-1"
                                    : "")
                            }
                        >
                            <header
                                className={
                                    "mb-3 flex items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold " +
                                    col.header
                                }
                            >
                                {col.title}
                                <span>{list.length}</span>
                            </header>

                            <div className="space-y-3">
                                {list.length === 0 && (
                                    <p className="py-6 text-center text-xs text-kg-muted">
                                        Belum ada pesanan.
                                    </p>
                                )}

                                {list.map((o) => (
                                    <article
                                        key={o.id}
                                        className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-kg-line"
                                    >
                                        <div className="flex items-baseline justify-between">
                                            <p className="text-base font-bold">
                                                #{o.code}
                                            </p>
                                            <p className="text-[11px] text-kg-muted">
                                                {o.time}
                                            </p>
                                        </div>
                                        <p className="text-[11px] text-kg-muted">
                                            {o.customer} · Ambil sendiri
                                        </p>

                                        <ul className="my-3 space-y-1 border-y border-kg-line py-3 text-xs">
                                            {o.items.map((i) => (
                                                <li key={i.name}>
                                                    {i.qty}× {i.name}
                                                </li>
                                            ))}
                                        </ul>

                                        {o.note && (
                                            <p className="mb-3 rounded-md bg-[#FCEBD0] px-2 py-1 text-[11px] text-[#8A5A12]">
                                                {o.note}
                                            </p>
                                        )}

                                        <div className="mb-3 flex items-baseline justify-between">
                                            <p className="text-sm font-bold">
                                                {rupiah(o.total)}
                                            </p>
                                            <p className="text-[11px] text-kg-muted">
                                                {o.payment}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            disabled={busy === o.id}
                                            onClick={() => advance(o.id)}
                                            className={
                                                "flex h-9 w-full items-center justify-between rounded-lg px-3 text-xs font-semibold transition disabled:opacity-60 " +
                                                (col.solid
                                                    ? "bg-kg-green text-white hover:bg-kg-green-hover"
                                                    : "bg-white text-kg-green-dark ring-1 ring-kg-line hover:bg-kg-mint")
                                            }
                                        >
                                            {col.action}
                                            <ArrowRight size={14} />
                                        </button>

                                        {col.key === "baru" && (
                                            <button
                                                type="button"
                                                onClick={() => setRejecting(o)}
                                                className="mt-2 h-9 w-full rounded-lg text-xs font-semibold text-red-700 ring-1 ring-kg-line transition hover:bg-red-50"
                                            >
                                                Tolak pesanan
                                            </button>
                                        )}
                                    </article>
                                ))}

                                {col.key === "siap" && (
                                    <div className="rounded-xl bg-kg-mint p-3 text-[11px] leading-relaxed text-kg-muted">
                                        <p className="flex items-center gap-1.5 font-semibold text-kg-green-dark">
                                            <Check size={14} /> Periksa
                                            pembayaran tunai
                                        </p>
                                        <p className="mt-1">
                                            Pastikan pesanan sudah dibayar
                                            sebelum menandainya selesai diambil.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </section>
                    );
                })}
            </div>
            {rejecting && (
                <RejectOrderDialog
                    key={rejecting.id}
                    order={rejecting}
                    onClose={() => setRejecting(null)}
                />
            )}
        </SidebarLayout>
    );
}
