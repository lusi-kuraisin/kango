import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { FieldError, PasswordField, TextField, inputClass } from '@/components/kango/form-field';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { MENU_TYPES } from '@/lib/kango';

/** Admin menambah gerai + akun pedagang yang langsung aktif. */
export default function AddStallDialog({ onClose }: { onClose: () => void }) {
    const form = useForm({
        name: '',
        owner_name: '',
        email: '',
        password: '',
        location_code: '',
        menu_type: MENU_TYPES[0] as string,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/admin/gerai', { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto font-sans">
                <DialogHeader>
                    <DialogTitle>Tambah gerai</DialogTitle>
                    <DialogDescription>
                        Gerai langsung aktif dan pedagang bisa masuk memakai email dan kata sandi awal di bawah.
                        Sampaikan kata sandinya kepada pedagang.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    <TextField
                        label="Nama gerai"
                        name="name"
                        required
                        autoFocus
                        placeholder="Contoh: Warung Teh Rina"
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        error={form.errors.name}
                    />
                    <TextField
                        label="Nama pedagang"
                        name="owner_name"
                        required
                        placeholder="Nama pemilik gerai"
                        value={form.data.owner_name}
                        onChange={(e) => form.setData('owner_name', e.target.value)}
                        error={form.errors.owner_name}
                    />
                    <TextField
                        label="Email pedagang"
                        name="email"
                        type="email"
                        required
                        placeholder="nama@email.com"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        error={form.errors.email}
                    />
                    <PasswordField
                        label="Kata sandi awal"
                        name="password"
                        required
                        autoComplete="new-password"
                        placeholder="Minimal 8 karakter"
                        value={form.data.password}
                        onChange={(e) => form.setData('password', e.target.value)}
                        error={form.errors.password}
                    />

                    <div className="grid grid-cols-2 gap-3">
                        <TextField
                            label="Lokasi gerai"
                            name="location_code"
                            required
                            maxLength={3}
                            placeholder="A03"
                            value={form.data.location_code}
                            onChange={(e) => form.setData('location_code', e.target.value.toUpperCase())}
                            error={form.errors.location_code}
                        />
                        <div className="space-y-2">
                            <label htmlFor="menu_type" className="text-xs font-semibold">
                                Jenis menu
                            </label>
                            <select
                                id="menu_type"
                                className={inputClass}
                                value={form.data.menu_type}
                                onChange={(e) => form.setData('menu_type', e.target.value)}
                            >
                                {MENU_TYPES.map((t) => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </select>
                            <FieldError message={form.errors.menu_type} />
                        </div>
                    </div>

                    <DialogFooter className="gap-2 pt-2">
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
                            className="h-11 rounded-xl bg-kg-green px-6 text-sm font-semibold text-white hover:bg-kg-green-hover disabled:opacity-70"
                        >
                            {form.processing ? 'Menyimpan…' : 'Tambah gerai'}
                        </button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
