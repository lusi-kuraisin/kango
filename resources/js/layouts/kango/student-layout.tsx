import { Link, router, usePage } from "@inertiajs/react";
import {
    ChevronLeft,
    MapPin,
    ShoppingBag,
    User as UserIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Auth } from "@/types";

type Props = {
    cartCount?: number;
    onCheckout?: () => void;
    mobileTitle?: string;
    backHref?: string;
    children: ReactNode;
};

const NAV = [
    { label: "Jelajahi menu", href: "/menu", hideOnMobile: false },
    { label: "Pesanan saya", href: "/pesanan", hideOnMobile: false },
    { label: "Bantuan", href: "/bantuan", hideOnMobile: true },
];

export default function StudentLayout({
    cartCount,
    onCheckout,
    mobileTitle,
    backHref = "/menu",
    children,
}: Props) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const path = usePage().url.split("?")[0];
    const showCart = cartCount !== undefined && onCheckout !== undefined;

    return (
        <div className="min-h-screen bg-[#EAE4E1] pb-28 font-sans text-kg-ink lg:bg-kg-page lg:pb-0">
            <header className="sticky top-0 z-30 rounded-b-3xl bg-white shadow-sm lg:rounded-none lg:border-b lg:border-kg-line lg:shadow-none">
                {/* Header mobile khusus halaman turunan */}
                {mobileTitle && (
                    <div className="flex h-14 items-center justify-between px-4 lg:hidden">
                        <Link
                            href={backHref}
                            className="flex items-center gap-2 text-base font-semibold"
                        >
                            <ChevronLeft size={20} aria-hidden />
                            {mobileTitle}
                        </Link>
                        <span className="text-2xl font-bold tracking-tight text-kg-green">
                            KanGO
                        </span>
                    </div>
                )}

                {/* Header utama (mobile di katalog, selalu di desktop) */}
                <div
                    className={
                        "mx-auto h-16 max-w-6xl items-center gap-5 px-5 lg:flex lg:h-[72px] lg:gap-10 lg:px-8 " +
                        (mobileTitle ? "hidden" : "flex")
                    }
                >
                    <Link
                        href="/menu"
                        className="text-2xl font-bold tracking-tight text-kg-green lg:text-[26px]"
                    >
                        KanGO
                    </Link>

                    <nav className="flex h-full flex-1 items-center gap-5 text-sm lg:gap-9">
                        {NAV.map((item) => {
                            const active =
                                item.href && path.startsWith(item.href);
                            const base =
                                "flex h-full items-center border-b-2 " +
                                (item.hideOnMobile ? "hidden sm:flex " : "");
                            if (!item.href) {
                                return (
                                    <span
                                        key={item.label}
                                        aria-disabled="true"
                                        title="Segera hadir"
                                        className={
                                            base +
                                            "cursor-not-allowed border-transparent text-kg-muted/70"
                                        }
                                    >
                                        {item.label}
                                    </span>
                                );
                            }
                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className={
                                        base +
                                        (active
                                            ? "border-kg-green font-semibold text-kg-green-dark"
                                            : "border-transparent text-kg-muted hover:text-kg-ink")
                                    }
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="hidden items-center gap-5 lg:flex">
                        <span className="flex items-center gap-1.5 text-xs font-medium">
                            <MapPin size={14} className="text-kg-green" />
                            Kantin UNPER
                        </span>
                        {showCart && (
                            <button
                                type="button"
                                onClick={onCheckout}
                                className="flex h-9 items-center gap-2 rounded-lg bg-kg-green px-3.5 text-xs font-semibold text-white transition hover:bg-kg-green-hover"
                            >
                                <ShoppingBag size={14} />
                                Keranjang
                                <span className="rounded bg-white/20 px-1.5 py-0.5">
                                    {cartCount}
                                </span>
                            </button>
                        )}
                    </div>

                    <DropdownMenu>
                        <DropdownMenuTrigger
                            aria-label="Akun saya"
                            className="flex h-9 items-center gap-2 rounded-lg px-2 text-xs font-medium hover:bg-kg-mint focus-visible:ring-2 focus-visible:ring-kg-green/40 focus-visible:outline-none"
                        >
                            <UserIcon size={18} className="lg:hidden" />
                            <span className="hidden lg:inline">Akun saya</span>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-52">
                            <DropdownMenuLabel className="truncate">
                                {auth.user.name}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                                <Link href="/akun">Pengaturan akun</Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => router.post("/logout")}
                            >
                                Keluar
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-5 py-6 lg:px-8 lg:py-8">
                {children}
            </main>

            {showCart && cartCount > 0 && (
                <button
                    type="button"
                    onClick={onCheckout}
                    className="fixed inset-x-4 bottom-4 z-30 flex h-14 items-center justify-between rounded-xl bg-kg-green px-5 text-sm font-semibold text-white shadow-lg lg:hidden"
                >
                    <span className="flex items-center gap-2">
                        <ShoppingBag size={18} />
                        Konfirmasi Pesanan
                    </span>
                    <span>Keranjang {cartCount}</span>
                </button>
            )}
        </div>
    );
}
