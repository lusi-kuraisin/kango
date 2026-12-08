import { router } from '@inertiajs/react';
import { useState } from 'react';

/** Lencana "Gerai buka / tutup" yang bisa diklik pedagang. */
export default function StallStatusToggle({ isOpen }: { isOpen: boolean }) {
    const [busy, setBusy] = useState(false);

    const toggle = () => {
        setBusy(true);
        router.patch('/pedagang/gerai/status', {}, { preserveScroll: true, onFinish: () => setBusy(false) });
    };

    return (
        <button
            type="button"
            onClick={toggle}
            disabled={busy}
            aria-pressed={isOpen}
            title={isOpen ? 'Klik untuk menutup gerai' : 'Klik untuk membuka gerai'}
            className={
                'flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-kg-green/40 focus-visible:outline-none ' +
                (isOpen
                    ? 'bg-kg-mint text-kg-green-dark hover:bg-kg-line'
                    : 'bg-red-50 text-red-700 hover:bg-red-100')
            }
        >
            <span className={'size-1.5 rounded-full ' + (isOpen ? 'bg-kg-green' : 'bg-red-500')} />
            {isOpen ? 'Gerai buka' : 'Gerai tutup'}
        </button>
    );
}
