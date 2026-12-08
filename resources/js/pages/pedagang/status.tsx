import { Head, router } from '@inertiajs/react';
import { Clock, XCircle } from 'lucide-react';

type Props = {
    stall: {
        name: string;
        location: string;
        status: 'menunggu' | 'aktif' | 'ditolak' | 'nonaktif';
        submitted_at: string | null;
    } | null;
};

export default function Status({ stall }: Props) {
    const pending = stall?.status === 'menunggu';

    let title = 'Akunmu belum terhubung dengan gerai';
    let body = 'Silakan hubungi admin kantin supaya akunmu dihubungkan dengan gerai.';

    if (stall?.status === 'menunggu') {
        title = 'Pendaftaran gerai sedang ditinjau';
        body = `Admin kantin sedang memeriksa data ${stall.name}. Setelah disetujui, kamu bisa langsung mengelola menu dan pesanan.`;
    } else if (stall?.status === 'ditolak') {
        title = 'Pendaftaran belum disetujui';
        body = `Pendaftaran ${stall.name} belum bisa disetujui. Silakan hubungi admin kantin untuk informasi lebih lanjut.`;
    } else if (stall?.status === 'nonaktif') {
        title = 'Gerai sedang dinonaktifkan';
        body = `${stall.name} dinonaktifkan oleh admin kantin, jadi belum bisa menerima pesanan. Hubungi admin kantin untuk mengaktifkannya kembali.`;
    }

    return (
        <div className="min-h-screen bg-[#EAE4E1] px-5 py-10 font-sans text-kg-ink lg:bg-kg-page">
            <Head title="Status gerai" />

            <div className="mx-auto max-w-md">
                <p className="mb-8 text-3xl font-bold tracking-tight text-kg-green">KanGO</p>

                <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-kg-line">
                    <div
                        className={
                            'mb-4 flex size-11 items-center justify-center rounded-full ' +
                            (pending ? 'bg-[#FCEBD0] text-[#8A5A12]' : 'bg-red-50 text-red-600')
                        }
                    >
                        {pending ? <Clock size={22} /> : <XCircle size={22} />}
                    </div>

                    <h1 className="text-xl font-bold">{title}</h1>
                    <p className="mt-2 text-sm leading-relaxed text-kg-muted">{body}</p>

                    {stall && (
                        <dl className="mt-5 space-y-2 border-t border-kg-line pt-4 text-xs">
                            <div className="flex justify-between">
                                <dt className="text-kg-muted">Nama gerai</dt>
                                <dd className="font-semibold">{stall.name}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-kg-muted">Lokasi</dt>
                                <dd className="font-semibold">Kantin UNPER · {stall.location}</dd>
                            </div>
                            {stall.submitted_at && (
                                <div className="flex justify-between">
                                    <dt className="text-kg-muted">Diajukan</dt>
                                    <dd className="font-semibold">{stall.submitted_at}</dd>
                                </div>
                            )}
                        </dl>
                    )}

                    <div className="mt-6 flex gap-3">
                        <button
                            type="button"
                            onClick={() => router.reload()}
                            className="h-11 flex-1 rounded-xl bg-kg-green text-sm font-semibold text-white hover:bg-kg-green-hover"
                        >
                            Periksa lagi
                        </button>
                        <button
                            type="button"
                            onClick={() => router.post('/logout')}
                            className="h-11 rounded-xl px-5 text-sm font-semibold ring-1 ring-kg-line hover:bg-kg-page"
                        >
                            Keluar
                        </button>
                    </div>
                </section>
            </div>
        </div>
    );
}
