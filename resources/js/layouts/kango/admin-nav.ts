import { CircleHelp, Store, Users } from 'lucide-react';
import type { SidebarNavItem } from '@/layouts/kango/sidebar-layout';

export type AdminNavKey = 'gerai' | 'akses' | 'none';

/** Menu samping untuk semua halaman admin. href kosong = belum ada halamannya. */
export function adminNav(active: AdminNavKey): SidebarNavItem[] {
    return [
        { label: 'Kelola gerai', icon: Store, href: '/admin/gerai', active: active === 'gerai' },
        { label: 'Hak akses', icon: Users, href: '/admin/akses', active: active === 'akses' },
        { label: 'Panduan', icon: CircleHelp },
    ];
}
