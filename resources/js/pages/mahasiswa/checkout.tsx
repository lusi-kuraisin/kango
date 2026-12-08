import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    Banknote,
    ChevronLeft,
    CircleCheck,
    Clock,
    LoaderCircle,
    MapPin,
} from 'lucide-react';
import { useState } from 'react';
import SafeImage from '@/components/kango/safe-image';
import { useCart } from '@/hooks/use-cart';
import StudentLayout from '@/layouts/kango/student-layout';
import { rupiah } from '@/lib/format';
import type { CheckoutLine } from '@/types/kango';

type Props = {
    stall: { name: string; location: string; hours: string | null } | null;
    items: CheckoutLine[];
    subtotal: number;
    serviceFee: number;
    total: number;
    prep: string;
    problem: string | null;
};

const card = 'rounded-2xl bg-white p-5 shadow-sm ring-1 ring-kg-line lg:p-6';

export default function Checkout({ stall, items, subtotal, serviceFee, total, prep, problem }: Props) {
    const cart = useCart();
    const [note, setNote] = useState('');
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const itemCount = items.reduce((sum, i) => sum + i.qty, 0);

    const submit = () => {
        setProcessing(true);
        setErrors({});
        router.post(
            '/pesanan',
            {
                items: Object.fromEntries(items.map((i) => [i.id, i.qty])),
                note,
            },
            {
                onSuccess: () => cart.clear(),
                onError: (e) => setErrors(e),
                onFinish: () => setProcessing(false),
            },
        );
    };

    if (!stall || items.length === 0) {
        return (
            <StudentLayout mobileTitle="Konfirmasi Pesanan" backHref="/menu">
                <Head title="Konfirmasi pesanan" />
                <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-kg-line">
                    <h1 className="text-lg font-bold">Pesanan belum bisa dibuat</h1>
                    <p className="mt-2 text-sm text-kg-muted">
                        {problem ?? 'Keranjangmu masih kosong.'}
                    </p>
                    <div className="mt-5 flex justify-center gap-3">
                        <button
                            type="button"
                            onClick={() => {
                                cart.clear();
                                router.visit('/menu');
                            }}
                            className="h-11 rounded-xl px-5 text-sm font-semibold ring-1 ring-kg-line hover:bg-kg-page"
                        >
                            Kosongkan keranjang
                        </button>
                        <Link
                            href="/menu"
                            className="inline-flex h-11 items-center rounded-xl bg-kg-green px-5 text-sm font-semibold text-white hover:bg-kg-green-hover"
                        >
                            Kembali ke menu
                        </Link>
                    </div>
                </div>
            </StudentLayout>
        );
    }

    return (
        <StudentLayout mobileTitle="Konfirmasi Pesanan" backHref="/menu">
            <Head title="Konfirmasi pesanan" />

            <Link
                href="/menu"
                className="mb-4 hidden w-fit items-center gap-1 text-xs font-semibold text-kg-green-dark hover:underline lg:flex"
            >
                <ChevronLeft size={14} /> Kembali ke menu
            </Link>

            <div className="mb-6 lg:flex lg:items-end lg:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">
                        Satu langkah lagi, lalu makan.
                    </h1>
                    <p className="mt-1 text-sm text-kg-muted">
                        Periksa pesananmu sebelum dikirim ke gerai.
                    </p>
                </div>
                <ol className="mt-3 hidden items-center gap-3 text-[11px] text-kg-muted lg:flex">
                    <li>01 Pilih menu</li>
                    <li aria-hidden>/</li>
                    <li className="font-semibold text-kg-green-dark" aria-current="step">
                        02 Konfirmasi
                    </li>
                    <li aria-hidden>/</li>
                    <li>03 Ambil pesanan</li>
                </ol>
            </div>

            <div className="grid gap-5 lg:grid-cols-[1fr_380px] lg:items-start">
                {/* Kolom kiri */}
                <div className="space-y-5">
                    <section className={card}>
                        <h2 className="text-lg font-bold">Pesanan dari {stall.name}</h2>
                        <p className="text-[11px] text-kg-muted">
                            Gerai {stall.location} • Kantin UNPER
                        </p>

                        <ul className="mt-4 divide-y divide-kg-line border-t border-kg-line">
                            {items.map((i) => (
                                <li key={i.id} className="flex items-center gap-4 py-4">
                                    <SafeImage src={i.image} className="size-16 shrink-0 rounded-lg bg-kg-mint object-cover" />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold">{i.name}</p>
                                        <p className="text-[11px] text-kg-muted">
                                            {i.qty} × {rupiah(i.price)}
                                        </p>
                                    </div>
                                    <p className="text-sm font-bold">{rupiah(i.price * i.qty)}</p>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className={card}>
                        <label htmlFor="note" className="text-sm font-bold">
                            Catatan untuk pedagang
                        </label>
                        <textarea
                            id="note"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            maxLength={200}
                            rows={2}
                            placeholder="Contoh: Sambal dipisah, ya. Terima kasih!"
                            className="mt-3 w-full resize-none rounded-xl border border-kg-line bg-kg-page px-4 py-3 text-xs outline-none placeholder:text-[#8A948D] focus:border-kg-green focus:ring-2 focus:ring-kg-green/25"
                        />
                        {errors.note && (
                            <p role="alert" className="mt-2 text-xs font-medium text-red-600">
                                {errors.note}
                            </p>
                        )}
                    </section>

                    <section className={card}>
                        <h2 className="mb-3 text-sm font-bold">Metode pembayaran</h2>
                        <div className="flex items-center gap-3">
                            <Banknote size={20} className="shrink-0 text-kg-muted" />
                            <div className="flex-1">
                                <p className="text-sm font-semibold">Tunai saat pengambilan</p>
                                <p className="text-[11px] text-kg-muted">
                                    Bayar langsung ke pedagang di gerai.
                                </p>
                            </div>
                            <CircleCheck
                                size={22}
                                className="fill-kg-green text-white"
                                aria-label="Dipilih"
                            />
                        </div>
                    </section>
                </div>

                {/* Kolom kanan */}
                <div className="space-y-5">
                    <section className={card}>
                        <h2 className="mb-4 text-lg font-bold">Ringkasan pesanan</h2>

                        <div className="flex gap-3 rounded-xl bg-kg-mint p-4">
                            <MapPin size={16} className="mt-0.5 shrink-0 text-kg-green" />
                            <div>
                                <p className="text-sm font-semibold text-kg-green-dark">
                                    Ambil sendiri di gerai
                                </p>
                                <p className="text-xs">
                                    {stall.name} · Gerai {stall.location}
                                </p>
                                <p className="mt-1 text-[10px] text-kg-muted">
                                    Estimasi {prep} setelah dikonfirmasi
                                </p>
                                {stall.hours && (
                                    <p className="text-[10px] text-kg-muted">Jam buka {stall.hours}</p>
                                )}
                            </div>
                        </div>

                        <dl className="mt-5 space-y-3 border-b border-kg-line pb-5 text-xs">
                            <div className="flex justify-between">
                                <dt className="text-kg-muted">Subtotal ({itemCount} item)</dt>
                                <dd className="font-semibold">{rupiah(subtotal)}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-kg-muted">Biaya layanan</dt>
                                <dd className="font-semibold">{rupiah(serviceFee)}</dd>
                            </div>
                        </dl>

                        <div className="my-5 flex items-baseline justify-between">
                            <p className="text-sm font-semibold">Total pembayaran</p>
                            <p className="text-2xl font-bold text-kg-green">{rupiah(total)}</p>
                        </div>

                        {errors.items && (
                            <p
                                role="alert"
                                className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                            >
                                {errors.items}
                            </p>
                        )}

                        <button
                            type="button"
                            onClick={submit}
                            disabled={processing}
                            className="flex h-12 w-full items-center justify-between rounded-xl bg-kg-green px-5 text-sm font-semibold text-white transition hover:bg-kg-green-hover focus-visible:ring-2 focus-visible:ring-kg-green/50 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-70"
                        >
                            <span>Buat pesanan</span>
                            {processing ? (
                                <LoaderCircle size={18} className="animate-spin" />
                            ) : (
                                <ArrowRight size={18} />
                            )}
                        </button>

                        <p className="mt-4 text-[11px] leading-relaxed text-kg-muted">
                            Pesanan akan dikonfirmasi oleh pedagang. Mohon ambil pesanan yang sudah kamu buat.
                        </p>
                    </section>

                    <section className="flex gap-3 rounded-2xl bg-kg-mint p-5 text-xs leading-relaxed text-kg-muted">
                        <Clock size={18} className="mt-0.5 shrink-0 text-kg-green" />
                        <div>
                            <p className="font-semibold text-kg-green-dark">
                                Tidak perlu menunggu di antrean.
                            </p>
                            <p className="mt-1">
                                Pantau status pesanan di halaman Pesanan saya. Datang ke gerai ketika
                                pesanan siap diambil.
                            </p>
                        </div>
                    </section>
                </div>
            </div>
        </StudentLayout>
    );
}
