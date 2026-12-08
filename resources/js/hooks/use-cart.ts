import { useSyncExternalStore } from "react";

const KEY = "kango-cart-v2";

type Cart = {
    stallId: number | null;
    items: Record<number, number>;
};

const EMPTY: Cart = { stallId: null, items: {} };
let snapshot: Cart | null = null;
const listeners = new Set<() => void>();

function read(): Cart {
    try {
        const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
        if (raw && typeof raw === "object" && raw.items) return raw as Cart;
    } catch {}
    return EMPTY;
}

function getSnapshot(): Cart {
    if (snapshot === null) snapshot = read();
    return snapshot;
}

function getServerSnapshot(): Cart {
    return EMPTY;
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
        if (e.key === KEY) {
            snapshot = null;
            listener();
        }
    };
    window.addEventListener("storage", onStorage);
    return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
    };
}

function write(next: Cart) {
    snapshot = next;
    try {
        localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    listeners.forEach((l) => l());
}

export function useCart() {
    const cart = useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot,
    );

    const add = (id: number, max: number, stallId: number) => {
        const cur = getSnapshot();
        write({
            stallId,
            items: {
                ...cur.items,
                [id]: Math.min((cur.items[id] ?? 0) + 1, max),
            },
        });
    };

    const remove = (id: number) => {
        const cur = getSnapshot();
        const items = { ...cur.items };
        if ((items[id] ?? 0) <= 1) delete items[id];
        else items[id] -= 1;
        write(Object.keys(items).length ? { ...cur, items } : EMPTY);
    };

    const clear = () => write(EMPTY);

    return { items: cart.items, stallId: cart.stallId, add, remove, clear };
}
