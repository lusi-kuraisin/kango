import { Link, router } from "@inertiajs/react";
import { LogOut, User as UserIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export type SidebarNavItem = {
    label: string;
    icon: LucideIcon;
    href?: string;
    active?: boolean;
};

type Props = {
    brandSub: string;
    nav: SidebarNavItem[];
    heading: string;
    subheading: string;
    badge: ReactNode;
    help: { title: string; body: string; action?: string };
    account: { name: string; sub: string };
    children: ReactNode;
};

export default function SidebarLayout({
    brandSub,
    nav,
    heading,
    subheading,
    badge,
    help,
    account,
    children,
}: Props) {
    const logout = () => router.post("/logout");

    return (
        <div className="min-h-screen bg-[#EAE4E1] font-sans text-kg-ink lg:bg-kg-page">
            {/* ===== Sidebar (desktop) ===== */}
            <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col overflow-y-auto border-r border-kg-line bg-white p-5 lg:flex">
                <div className="mb-5 border-b border-kg-line pb-5">
                    <p className="text-2xl font-bold tracking-tight text-kg-green">
                        KanGO
                    </p>
                    <p className="mt-1 text-[10px] font-medium tracking-wide text-kg-muted uppercase">
                        {brandSub}
                    </p>
                </div>

                <nav className="space-y-1">
                    {nav.map((item) => (
                        <NavEntry key={item.label} item={item} />
                    ))}
                </nav>

                <div className="mt-auto space-y-4 pt-6">
                    <div className="rounded-xl bg-kg-mint p-4 text-xs leading-relaxed text-kg-muted">
                        <p className="font-semibold text-kg-green-dark">
                            {help.title}
                        </p>
                        <p className="mt-1">{help.body}</p>
                        {help.action && (
                            <span
                                aria-disabled="true"
                                title="Segera hadir"
                                className="mt-2 inline-block font-semibold text-kg-green/60"
                            >
                                {help.action}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-kg-line pt-4">
                        <Link
                            href="/akun"
                            title="Pengaturan akun"
                            className="min-w-0 rounded-lg hover:opacity-70"
                        >
                            <p className="truncate text-sm font-semibold">
                                {account.name}
                            </p>
                            <p className="truncate text-[11px] text-kg-muted">
                                {account.sub}
                            </p>
                        </Link>
                        <button
                            type="button"
                            onClick={logout}
                            aria-label="Keluar"
                            className="rounded-lg p-2 text-kg-muted hover:bg-kg-mint hover:text-kg-ink"
                        >
                            <LogOut size={16} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* ===== Header (mobile) ===== */}
            <header className="rounded-b-3xl bg-white px-5 pt-5 pb-4 shadow-sm lg:hidden">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-2xl font-bold tracking-tight text-kg-green">
                            KanGO
                        </p>
                        <p className="text-[10px] font-medium tracking-wide text-kg-muted uppercase">
                            {brandSub}
                        </p>
                    </div>
                    <div className="flex items-center">
                        <Link
                            href="/akun"
                            aria-label="Pengaturan akun"
                            className="rounded-lg p-2 text-kg-muted hover:bg-kg-mint"
                        >
                            <UserIcon size={18} />
                        </Link>
                        <button
                            type="button"
                            onClick={logout}
                            aria-label="Keluar"
                            className="rounded-lg p-2 text-kg-muted hover:bg-kg-mint"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>

                <nav className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                    {nav.map((item) => (
                        <MobileNavEntry key={item.label} item={item} />
                    ))}
                </nav>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-kg-line pt-3">
                    <div className="min-w-0">
                        <p className="truncate font-semibold">{heading}</p>
                        <p className="truncate text-xs text-kg-muted">
                            {subheading}
                        </p>
                    </div>
                    {badge}
                </div>
            </header>

            <div className="lg:pl-60">
                {/* Topbar (desktop) */}
                <div className="hidden h-16 items-center justify-between border-b border-kg-line bg-white px-8 lg:flex">
                    <div>
                        <p className="text-sm font-semibold">{heading}</p>
                        <p className="text-[11px] text-kg-muted">
                            {subheading}
                        </p>
                    </div>
                    {badge}
                </div>

                <main className="px-5 py-6 lg:px-8 lg:py-8">{children}</main>
            </div>
        </div>
    );
}

function NavEntry({ item }: { item: SidebarNavItem }) {
    const Icon = item.icon;
    const base = "flex h-10 items-center gap-3 rounded-lg px-3 text-sm ";

    if (!item.href) {
        return (
            <span
                aria-disabled="true"
                title="Segera hadir"
                className={base + "cursor-not-allowed text-kg-muted/70"}
            >
                <Icon size={16} />
                {item.label}
            </span>
        );
    }
    return (
        <Link
            href={item.href}
            className={
                base +
                (item.active
                    ? "bg-kg-mint font-semibold text-kg-green-dark"
                    : "text-kg-muted hover:bg-kg-page hover:text-kg-ink")
            }
        >
            <Icon size={16} />
            {item.label}
        </Link>
    );
}

function MobileNavEntry({ item }: { item: SidebarNavItem }) {
    if (!item.href) {
        return (
            <span
                aria-disabled="true"
                title="Segera hadir"
                className="text-kg-muted/60"
            >
                {item.label}
            </span>
        );
    }
    return (
        <Link
            href={item.href}
            className={
                item.active
                    ? "font-semibold text-kg-green-dark"
                    : "text-kg-muted"
            }
        >
            {item.label}
        </Link>
    );
}
