import { Head, router } from "@inertiajs/react";
import { Check, Clock, Minus, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import SafeImage from "@/components/kango/safe-image";
import { useCart } from "@/hooks/use-cart";
import StudentLayout from "@/layouts/kango/student-layout";
import { rupiah } from "@/lib/format";
import type { Category, Menu } from "@/types/kango";

const CATEGORIES: { key: Category | "semua"; label: string }[] = [
    { key: "semua", label: "Semua menu" },
    { key: "makanan", label: "Makanan" },
    { key: "minuman", label: "Minuman" },
    { key: "camilan", label: "Camilan" },
];

export default function MenuPage({ menus }: { menus: Menu[] }) {
    const [category, setCategory] = useState<Category | "semua">("semua");
    const [query, setQuery] = useState("");
    const [stallId, setStallId] = useState<number | "semua">("semua");
    const cart = useCart();

    const cartCount = menus.reduce(
        (sum, m) => sum + (cart.items[m.id] ?? 0),
        0,
    );

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return menus.filter(
            (m) =>
                (category === "semua" || m.category === category) &&
                (stallId === "semua" || m.stall.id === stallId) &&
                (q === "" ||
                    m.name.toLowerCase().includes(q) ||
                    m.stall.name.toLowerCase().includes(q)),
        );
    }, [menus, category, query, stallId]);

    const stalls = useMemo(
        () =>
            Array.from(
                new Map(menus.map((m) => [m.stall.id, m.stall])).values(),
            ),
        [menus],
    );

    const checkout = () => {
        if (cartCount === 0) {
            toast.info("Keranjang masih kosong. Pilih menu dulu ya.");
            return;
        }
        const cartParam = Object.entries(cart.items)
            .map(([id, qty]) => `${id}:${qty}`)
            .join(",");
        router.get("/checkout", { cart: cartParam });
    };

    // Satu pesanan = satu gerai
    const handleAdd = (m: Menu) => {
        if (
            cartCount > 0 &&
            cart.stallId !== null &&
            cart.stallId !== m.stall.id
        ) {
            const ok = window.confirm(
                `Keranjangmu berisi menu dari gerai lain. Kosongkan dan mulai pesanan baru dari ${m.stall.name}?`,
            );
            if (!ok) return;
            cart.clear();
        }
        cart.add(m.id, m.stock, m.stall.id);
    };

    const chips = (
        <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
                <button
                    key={c.key}
                    type="button"
                    onClick={() => setCategory(c.key)}
                    aria-pressed={category === c.key}
                    className={
                        "h-8 rounded-full px-4 text-xs font-medium transition " +
                        (category === c.key
                            ? "bg-kg-green text-white"
                            : "bg-white text-kg-ink ring-1 ring-kg-line hover:bg-kg-mint")
                    }
                >
                    {c.label}
                </button>
            ))}
        </div>
    );

    const searchBox = (
        <label className="flex h-12 w-full items-center gap-3 rounded-xl bg-white px-4 shadow-sm ring-1 ring-kg-line focus-within:ring-2 focus-within:ring-kg-green/40">
            <Search size={18} className="shrink-0 text-kg-muted" />
            <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari makanan, minuman, atau gerai..."
                aria-label="Cari menu"
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#8A948D]"
            />
        </label>
    );

    const stallFilter = (
        <select
            aria-label="Filter gerai"
            value={stallId}
            onChange={(e) =>
                setStallId(
                    e.target.value === "semua"
                        ? "semua"
                        : Number(e.target.value),
                )
            }
            className="h-12 w-36 shrink-0 rounded-xl bg-white px-3 text-xs shadow-sm ring-1 ring-kg-line outline-none focus:ring-2 focus:ring-kg-green/40 sm:w-44"
        >
            <option value="semua">Semua gerai</option>
            {stalls.map((s) => (
                <option key={s.id} value={s.id}>
                    {s.name}
                </option>
            ))}
        </select>
    );

    const search = (
        <div className="flex gap-2">
            {searchBox}
            {stallFilter}
        </div>
    );

    return (
        <StudentLayout cartCount={cartCount} onCheckout={checkout}>
            <Head title="Jelajahi menu" />

            <p className="mb-3 text-[11px] font-semibold tracking-wide text-kg-green uppercase">
                Kantin digital kampus
            </p>

            {/* Judul + pencarian */}
            <div className="mb-6 lg:flex lg:items-end lg:justify-between lg:gap-8">
                <div className="hidden lg:block">
                    <h1 className="text-3xl font-bold tracking-tight">
                        Mau makan apa hari ini?
                    </h1>
                    <p className="mt-2 text-sm text-kg-muted">
                        Pesan dulu, ambil saat siap. Waktu istirahat jadi lebih
                        berarti.
                    </p>
                </div>
                <div className="lg:w-[560px]">{search}</div>
            </div>

            {/* Judul + chip (mobile) */}
            <div className="mb-6 space-y-3 lg:hidden">
                <h1 className="text-lg font-bold">Mau makan apa hari ini?</h1>
                {chips}
            </div>

            {/* Hero (desktop) */}
            <section className="mb-10 hidden overflow-hidden rounded-3xl bg-kg-mint lg:grid lg:grid-cols-[1.1fr_1fr]">
                <div className="flex flex-col justify-center gap-4 p-10">
                    <span className="w-fit rounded-full bg-white px-3 py-1 text-[10px] font-semibold text-kg-green-dark uppercase">
                        Makan enak, tanpa antre panjang
                    </span>
                    <h2 className="text-4xl leading-tight font-bold text-kg-green-dark">
                        Isi tenaga.
                        <br />
                        Lanjutkan ceritamu.
                    </h2>
                    <p className="max-w-sm text-sm leading-relaxed text-kg-muted">
                        Pilih menu favorit dari kantin kampusmu. Bayar dan ambil
                        langsung di gerai.
                    </p>
                </div>
                <div className="relative min-h-64">
                    <img
                        src="/images/login-hero.jpg"
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                    <span className="absolute bottom-6 left-6 flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-medium shadow">
                        <Check size={14} className="text-kg-green" />
                        Pesan • Tunggu • Ambil
                    </span>
                </div>
            </section>

            {/* Daftar menu */}
            <section>
                <div className="mb-5 lg:flex lg:items-end lg:justify-between">
                    <div>
                        <h2 className="text-xl font-bold lg:text-2xl">
                            Temukan favoritmu
                        </h2>
                        <p className="mt-1 text-sm text-kg-muted">
                            Pilihan sederhana untuk jeda yang lebih nikmat.
                        </p>
                    </div>
                    <div className="mt-3 hidden lg:mt-0 lg:block">{chips}</div>
                </div>

                {visible.length === 0 ? (
                    <p className="rounded-2xl bg-white p-8 text-center text-sm text-kg-muted">
                        Menu tidak ditemukan. Coba kata kunci atau kategori
                        lain.
                    </p>
                ) : (
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                        {visible.map((m) => (
                            <MenuCard
                                key={m.id}
                                menu={m}
                                qty={cart.items[m.id] ?? 0}
                                onAdd={() => handleAdd(m)}
                                onRemove={() => cart.remove(m.id)}
                            />
                        ))}
                    </div>
                )}
            </section>

            {/* Langkah (desktop) */}
            <section className="mt-10 hidden items-center justify-between rounded-2xl bg-white px-6 py-4 shadow-sm ring-1 ring-kg-line lg:flex">
                <div>
                    <p className="text-sm font-semibold">
                        Istirahat lebih santai.
                    </p>
                    <p className="text-xs text-kg-muted">
                        Semua pesanan diambil sendiri di gerai.
                    </p>
                </div>
                <ol className="flex gap-10 text-xs">
                    {["Pilih menu", "Tunggu konfirmasi", "Bayar & ambil"].map(
                        (s, i) => (
                            <li key={s} className="flex items-center gap-2">
                                <span className="flex size-6 items-center justify-center rounded-full bg-kg-mint font-semibold text-kg-green-dark">
                                    {i + 1}
                                </span>
                                {s}
                            </li>
                        ),
                    )}
                </ol>
            </section>
        </StudentLayout>
    );
}

function MenuCard({
    menu,
    qty,
    onAdd,
    onRemove,
}: {
    menu: Menu;
    qty: number;
    onAdd: () => void;
    onRemove: () => void;
}) {
    const soldOut = menu.stock === 0;
    const closed = !menu.stall.open;
    const unavailable = soldOut || closed;

    return (
        <article className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
            <div className="relative aspect-[4/3] overflow-hidden bg-kg-mint">
                <SafeImage
                    src={menu.image}
                    alt={menu.name}
                    className="absolute inset-0 size-full object-cover"
                />
                <span className="absolute top-2 left-2 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-kg-green-dark shadow-sm">
                    {closed
                        ? "Gerai tutup"
                        : soldOut
                          ? "Habis"
                          : `Tersedia ${menu.stock} ${menu.unit}`}
                </span>
            </div>

            <div className="flex flex-1 flex-col gap-1 p-3 lg:p-4">
                <h3 className="text-sm font-bold lg:text-[15px]">
                    {menu.name}
                </h3>
                <p className="text-[11px] text-kg-muted">
                    {menu.stall.name} · Gerai {menu.stall.location}
                </p>
                <p className="flex items-center gap-1 text-[11px] text-kg-muted">
                    <Clock size={12} />
                    {menu.prep}
                </p>

                <div className="mt-auto flex items-center justify-between pt-3">
                    <span className="text-sm font-bold lg:text-[15px]">
                        {rupiah(menu.price)}
                    </span>

                    {qty > 0 ? (
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={onRemove}
                                aria-label={`Kurangi ${menu.name}`}
                                className="flex size-7 items-center justify-center rounded-lg bg-kg-mint text-kg-green-dark hover:bg-kg-line"
                            >
                                <Minus size={14} />
                            </button>
                            <span className="w-4 text-center text-xs font-semibold">
                                {qty}
                            </span>
                            <button
                                type="button"
                                onClick={onAdd}
                                disabled={unavailable || qty >= menu.stock}
                                aria-label={`Tambah ${menu.name}`}
                                className="flex size-7 items-center justify-center rounded-lg bg-kg-green text-white hover:bg-kg-green-hover disabled:opacity-40"
                            >
                                <Plus size={14} />
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={onAdd}
                            disabled={unavailable}
                            aria-label={`Tambah ${menu.name} ke keranjang`}
                            className="flex size-8 items-center justify-center rounded-lg bg-kg-green text-white hover:bg-kg-green-hover disabled:opacity-40"
                        >
                            <Plus size={16} />
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
}
