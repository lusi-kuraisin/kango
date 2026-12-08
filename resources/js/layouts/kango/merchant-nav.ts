import { BarChart3, ClipboardList, LayoutGrid, Store } from 'lucide-react';
import type { SidebarNavItem } from '@/layouts/kango/sidebar-layout';

export type MerchantNavKey = 'pesanan' | 'menu' | 'penjualan' | 'profil' | 'none';

/** Menu samping untuk semua halaman pedagang. */
export function merchantNav(active: MerchantNavKey): SidebarNavItem[] {
    return [
        { label: 'Pesanan', icon: ClipboardList, href: '/pedagang/pesanan', active: active === 'pesanan' },
        { label: 'Menu & stok', icon: LayoutGrid, href: '/pedagang/menu', active: active === 'menu' },
        { label: 'Penjualan', icon: BarChart3, href: '/pedagang/penjualan', active: active === 'penjualan' },
        { label: 'Profil gerai', icon: Store, href: '/pedagang/profil', active: active === 'profil' },
    ];
}
