import { Head, Link, router, usePoll } from "@inertiajs/react";
import { Check, Clock, MapPin } from "lucide-react";
import { useState } from "react";
import StudentLayout from "@/layouts/kango/student-layout";
import { rupiah } from "@/lib/format";
import type { OrderView } from "@/types/kango";

const HEADING: Record<OrderView["status"], string> = {
    baru: "Pesananmu sudah dikirim, tunggu konfirmasi ya.",
    diproses: "Lagi disiapkan, tunggu sebentar ya.",
    siap: "Pesananmu siap diambil!",
    selesai: "Selamat menikmati!",
    dibatalkan: "Pesanan dibatalkan.",
};

const DONE_COUNT: Record<OrderView["status"], number> = {
    baru: 0,
    diproses: 1,
    siap: 2,
    selesai: 4,
    dibatalkan: 0,
};

const card = "rounded-2xl bg-white p-5 shadow-sm ring-1 ring-kg-line";

export default function Pesanan({ order }: { order: OrderView | null }) {
    usePoll(
        10_000,
        { only: ["order"] },
        {
            autoStart:
                order !== null &&
                order.status !== "selesai" &&
                order.status !== "dibatalkan",
        },
    );

    return (
        <StudentLayout mobileTitle="Pesanan saya" backHref="/pesanan">
            <Head title="Pesanan saya" />

            {order === null ? (
                <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-kg-line">
                    <h1 className="text-lg font-bold">
                        Pesanan tidak ditemukan
                    </h1>
                    <Link
                        href="/pesanan"
                        className="mt-5 inline-flex h-11 items-center rounded-xl bg-kg-green px-5 text-sm font-semibold text-white hover:bg-kg-green-hover"
                    >
                        Lihat semua pesanan
                    </Link>
                </div>
            ) : (
                <OrderDetail order={order} />
            )}
        </StudentLayout>
    );
}

function OrderDetail({ order }: { order: OrderView }) {
    const done = DONE_COUNT[order.status];
    const cancelled = order.status === "dibatalkan";
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const cancel = () => {
        if (!window.confirm("Batalkan pesanan ini?")) return;
        setBusy(true);
        setError(null);
        router.patch(
            `/pesanan/${order.id}/batal`,
            {},
            {
                preserveScroll: true,
                onError: (e) =>
                    setError(e.cancel ?? "Pesanan gagal dibatalkan."),
                onFinish: () => setBusy(false),
            },
        );
    };

    const steps = [
        {
            title: "Pesanan diterima",
            desc: order.times.accepted
                ? `${order.times.accepted} · Dikonfirmasi pedagang`
                : "Menunggu konfirmasi pedagang",
        },
        { title: "Sedang dimasak", desc: "Menu kamu sedang disiapkan" },
        {
            title: "Siap diambil",
            desc: order.times.ready
                ? `${order.times.ready} · Pesanan siap diambil`
                : "Datang setelah status ini aktif",
        },
        {
            title: "Selesai",
            desc: order.times.done
                ? `${order.times.done} · Pesanan dibayar dan diambil`
                : "Pesanan dibayar dan diambil",
        },
    ];

    return (
        <div className="mx-auto max-w-xl space-y-4">
            <Link
                href="/pesanan"
                className="hidden w-fit text-xs font-semibold text-kg-green-dark hover:underline lg:block"
            >
                ‹ Semua pesanan
            </Link>

            <header>
                <p className="text-[11px] font-semibold tracking-wide text-kg-green uppercase">
                    Pesanan #{order.code}
                </p>
                <h1 className="mt-2 text-2xl font-bold tracking-tight">
                    {HEADING[order.status]}
                </h1>
                <p className="mt-1 text-sm text-kg-muted">
                    {order.stall.name} · Gerai {order.stall.location}
                </p>
            </header>

            {cancelled && (
                <section className="rounded-2xl bg-red-50 p-5 ring-1 ring-red-100">
                    <p className="text-sm font-semibold text-red-700">
                        {order.cancelledBy === "pedagang"
                            ? "Dibatalkan oleh gerai"
                            : "Dibatalkan oleh kamu"}
                    </p>
                    {order.cancelReason && (
                        <p className="mt-1 text-xs text-red-700/90">
                            Alasan: {order.cancelReason}
                        </p>
                    )}
                    <p className="mt-2 text-[11px] text-kg-muted">
                        Stok menu sudah dikembalikan. Kamu bisa membuat pesanan
                        baru kapan saja.
                    </p>
                    <Link
                        href="/menu"
                        className="mt-4 inline-flex h-10 items-center rounded-lg bg-kg-green px-4 text-xs font-semibold text-white hover:bg-kg-green-hover"
                    >
                        Pesan lagi
                    </Link>
                </section>
            )}

            {!cancelled && order.status !== "selesai" && (
                <section className="flex gap-3 rounded-2xl bg-kg-mint p-5">
                    <Clock size={20} className="mt-1 shrink-0 text-kg-green" />
                    <div>
                        {order.status === "siap" ? (
                            <>
                                <p className="text-xs text-kg-green-dark">
                                    Siap diambil
                                </p>
                                <p className="mt-1 text-lg font-bold text-kg-green-dark">
                                    Silakan datang ke gerai
                                </p>
                            </>
                        ) : (
                            <>
                                <p className="text-xs text-kg-green-dark">
                                    {order.status === "diproses"
                                        ? "Estimasi siap diambil"
                                        : "Estimasi setelah dikonfirmasi"}
                                </p>
                                <p className="mt-1 text-3xl font-bold text-kg-green-dark">
                                    {order.eta ?? order.prep}
                                </p>
                                <p className="mt-1 text-[11px] text-kg-muted">
                                    Waktu dapat berubah sesuai antrean gerai.
                                </p>
                            </>
                        )}
                    </div>
                </section>
            )}

            {!cancelled && (
                <section className={card}>
                    <h2 className="mb-4 text-lg font-bold">Status pesanan</h2>
                    <ol className="space-y-5">
                        {steps.map((s, i) => {
                            const isDone = i < done;
                            const isCurrent = i === done;
                            const filled = isDone || isCurrent;
                            return (
                                <li
                                    key={s.title}
                                    className="flex gap-3"
                                    aria-current={
                                        isCurrent ? "step" : undefined
                                    }
                                >
                                    <span
                                        className={
                                            "flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold " +
                                            (filled
                                                ? "bg-kg-green text-white"
                                                : "bg-kg-line text-kg-muted")
                                        }
                                    >
                                        {filled ? (
                                            i === 0 &&
                                            order.status === "baru" ? (
                                                <Clock size={12} />
                                            ) : (
                                                <Check size={13} />
                                            )
                                        ) : i === done + 1 ? (
                                            <Clock size={12} />
                                        ) : (
                                            i + 1
                                        )}
                                    </span>
                                    <div>
                                        <p
                                            className={
                                                "text-sm font-semibold " +
                                                (isCurrent
                                                    ? "text-kg-green"
                                                    : filled
                                                      ? ""
                                                      : "text-kg-muted")
                                            }
                                        >
                                            {s.title}
                                        </p>
                                        <p className="text-[11px] text-kg-muted">
                                            {s.desc}
                                        </p>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                </section>
            )}

            {!cancelled && (
                <section className={card}>
                    <div className="flex gap-3">
                        <MapPin
                            size={18}
                            className="mt-0.5 shrink-0 text-kg-green"
                        />
                        <div>
                            <p className="text-sm font-semibold">
                                Ambil di {order.stall.name}
                            </p>
                            <p className="text-[11px] text-kg-muted">
                                Kantin UNPER · Gerai {order.stall.location}
                                {order.stall.hours
                                    ? ` · Buka ${order.stall.hours}`
                                    : ""}
                            </p>
                        </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-kg-line pt-4">
                        <p className="text-xs text-kg-muted">
                            Nomor pengambilan
                        </p>
                        <p className="text-3xl font-bold text-kg-green-dark">
                            {order.number}
                        </p>
                    </div>
                </section>
            )}

            <section className={card}>
                <h2 className="mb-4 text-lg font-bold">Ringkasan pesanan</h2>
                <ul className="space-y-2 text-xs">
                    {order.items.map((i) => (
                        <li key={i.name} className="flex justify-between">
                            <span>
                                {i.qty}× {i.name}
                            </span>
                            <span className="font-medium">
                                {rupiah(i.price * i.qty)}
                            </span>
                        </li>
                    ))}
                </ul>
                {order.note && (
                    <p className="mt-3 rounded-lg bg-kg-page px-3 py-2 text-[11px] text-kg-muted">
                        Catatan: {order.note}
                    </p>
                )}
                <div className="mt-4 flex items-baseline justify-between border-t border-kg-line pt-4">
                    <p className="text-xs text-kg-muted">
                        Total · Tunai di gerai
                    </p>
                    <p
                        className={
                            "text-lg font-bold " +
                            (cancelled
                                ? "text-kg-muted line-through"
                                : "text-kg-green")
                        }
                    >
                        {rupiah(order.total)}
                    </p>
                </div>
                <p
                    className={
                        "mt-1 text-[11px] font-medium " +
                        (cancelled
                            ? "text-kg-muted"
                            : order.paid
                              ? "text-kg-green"
                              : "text-[#9A6412]")
                    }
                >
                    {cancelled
                        ? "Tidak ada tagihan"
                        : order.paid
                          ? "Sudah dibayar"
                          : "Belum dibayar"}
                </p>
            </section>

            {order.status === "baru" && (
                <div className="space-y-2">
                    {error && (
                        <p
                            role="alert"
                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                        >
                            {error}
                        </p>
                    )}
                    <button
                        type="button"
                        onClick={cancel}
                        disabled={busy}
                        className="h-11 w-full rounded-xl text-sm font-semibold text-red-700 ring-1 ring-red-200 transition hover:bg-red-50 disabled:opacity-60"
                    >
                        {busy ? "Membatalkan…" : "Batalkan pesanan"}
                    </button>
                    <p className="text-center text-[11px] text-kg-muted">
                        Pesanan hanya bisa dibatalkan sebelum diterima pedagang.
                    </p>
                </div>
            )}
        </div>
    );
}
