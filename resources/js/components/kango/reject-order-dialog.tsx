import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { FieldError } from '@/components/kango/form-field';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { OrderCard } from '@/types/kango';

const PRESETS = ['Stok habis', 'Menu sedang tidak tersedia', 'Gerai segera tutup'];

export default function RejectOrderDialog({ order, onClose }: { order: OrderCard; onClose: () => void }) {
    const form = useForm({ reason: '' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.patch(`/pedagang/pesanan/${order.id}/tolak`, { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-md font-sans">
                <DialogHeader>
                    <DialogTitle>Tolak pesanan #{order.code}?</DialogTitle>
                    <DialogDescription>
                        Mahasiswa akan melihat alasanmu, dan stok menu dikembalikan otomatis.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                        {PRESETS.map((p) => (
                            <button
                                key={p}
                                type="button"
                                onClick={() => form.setData('reason', p)}
                                className={
                                    'h-8 rounded-full px-3 text-xs font-medium ring-1 transition ' +
                                    (form.data.reason === p
                                        ? 'bg-kg-green text-white ring-kg-green'
                                        : 'bg-white ring-kg-line hover:bg-kg-mint')
                                }
                            >
                                {p}
                            </button>
                        ))}
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="reason" className="text-xs font-semibold">
                            Alasan penolakan
                        </label>
                        <textarea
                            id="reason"
                            rows={2}
                            maxLength={120}
                            value={form.data.reason}
                            onChange={(e) => form.setData('reason', e.target.value)}
                            placeholder="Tulis alasan singkat..."
                            className="w-full resize-none rounded-xl border border-kg-line bg-white px-4 py-3 text-sm outline-none placeholder:text-[#8A948D] focus:border-kg-green focus:ring-2 focus:ring-kg-green/25"
                        />
                        <FieldError message={form.errors.reason} />
                    </div>

                    <DialogFooter className="gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="h-11 rounded-xl px-5 text-sm font-semibold ring-1 ring-kg-line hover:bg-kg-page"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="h-11 rounded-xl bg-red-600 px-6 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-70"
                        >
                            {form.processing ? 'Memproses…' : 'Tolak pesanan'}
                        </button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
