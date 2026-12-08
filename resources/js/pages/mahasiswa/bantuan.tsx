import { Head } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import StudentLayout from '@/layouts/kango/student-layout';

const FAQ = [
    {
        q: 'Bagaimana cara memesan?',
        a: 'Buka Jelajahi menu, tekan tombol + pada menu yang kamu mau, lalu buka Keranjang. Periksa pesananmu di halaman konfirmasi dan tekan Buat pesanan.',
    },
    {
        q: 'Apakah bisa memesan dari beberapa gerai sekaligus?',
        a: 'Belum. Satu pesanan hanya untuk satu gerai. Kalau ingin menu dari gerai lain, buat pesanan terpisah setelah pesanan pertama selesai dibuat.',
    },
    {
        q: 'Bagaimana cara membayar?',
        a: 'Pembayaran dilakukan tunai langsung ke pedagang saat kamu mengambil pesanan di gerai. Belum ada pembayaran online.',
    },
    {
        q: 'Berapa lama pesananku siap?',
        a: 'Estimasi waktu muncul di halaman pesananmu setelah pedagang menerima pesanan. Waktu bisa berubah sesuai antrean gerai.',
    },
    {
        q: 'Bagaimana cara mengambil pesanan?',
        a: 'Pantau status di halaman Pesanan saya. Saat statusnya Siap diambil, datang ke gerai dan sebutkan nomor pengambilan yang tertera di halaman pesananmu.',
    },
    {
        q: 'Bisakah pesanan dibatalkan?',
        a: 'Bisa, selama statusnya masih Menunggu konfirmasi. Buka detail pesananmu lalu tekan Batalkan pesanan. Setelah pedagang menerima pesanan, pembatalan tidak bisa dilakukan lagi.',
    },
    {
        q: 'Pesananku ditolak oleh gerai, bagaimana?',
        a: 'Alasan penolakan tampil di detail pesananmu dan stok menu otomatis dikembalikan. Kamu bisa langsung membuat pesanan baru.',
    },
    {
        q: 'Kenapa menu tidak bisa dipesan?',
        a: 'Menu yang bertanda Habis stoknya sedang kosong, dan menu bertanda Gerai tutup tidak bisa dipesan sampai gerainya buka lagi.',
    },
    {
        q: 'Aku lupa kata sandi.',
        a: 'Keluar dari akunmu, lalu di halaman masuk pilih Lupa kata sandi? dan ikuti petunjuknya.',
    },
];

export default function Bantuan() {
    return (
        <StudentLayout mobileTitle="Bantuan" backHref="/menu">
            <Head title="Bantuan" />

            <div className="mx-auto max-w-2xl">
                <header className="mb-6">
                    <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Bantuan</h1>
                    <p className="mt-1 text-sm text-kg-muted">Jawaban untuk pertanyaan yang paling sering muncul.</p>
                </header>

                <div className="space-y-3">
                    {FAQ.map((item) => (
                        <details
                            key={item.q}
                            className="group rounded-2xl bg-white p-5 shadow-sm ring-1 ring-kg-line open:ring-kg-green/30"
                        >
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
                                {item.q}
                                <ChevronDown
                                    size={16}
                                    className="shrink-0 text-kg-muted transition-transform group-open:rotate-180"
                                />
                            </summary>
                            <p className="mt-3 text-sm leading-relaxed text-kg-muted">{item.a}</p>
                        </details>
                    ))}
                </div>
            </div>
        </StudentLayout>
    );
}
