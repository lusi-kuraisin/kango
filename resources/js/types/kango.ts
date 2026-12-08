export type Category = 'makanan' | 'minuman' | 'camilan';

export type Menu = {
    id: number;
    name: string;
    price: number;
    category: Category;
    stock: number;
    unit: string;
    prep: string;
    image: string | null;
    stall: { id: number; name: string; location: string; open: boolean };
};

export type OrderStatus = 'baru' | 'diproses' | 'siap';

export type OrderCard = {
    id: number;
    code: string;
    status: OrderStatus;
    customer: string;
    time: string;
    items: { qty: number; name: string }[];
    note: string | null;
    total: number;
    payment: string;
};

export type StallStatus = 'menunggu' | 'aktif' | 'ditolak' | 'nonaktif';

export type StallRow = {
    id: number;
    name: string;
    owner_name: string;
    owner_email: string;
    location_code: string;
    location: string;
    menu_type: string;
    status: StallStatus;
    submitted_at: string | null;
};

export type CheckoutLine = {
    id: number;
    name: string;
    price: number;
    image: string | null;
    qty: number;
};

export type OrderView = {
    id: number;
    code: string;
    number: string;
    status: 'baru' | 'diproses' | 'siap' | 'selesai' | 'dibatalkan';
    stall: { name: string; location: string; hours: string | null };
    items: { name: string; qty: number; price: number }[];
    total: number;
    note: string | null;
    paid: boolean;
    times: { accepted: string | null; ready: string | null; done: string | null };
    eta: string | null;
    prep: string;
    cancelReason: string | null;
    cancelledBy: 'mahasiswa' | 'pedagang' | null;
};

export type MenuRow = {
    id: number;
    name: string;
    category: Category;
    price: number;
    stock: number;
    unit: string;
    prep_min: number;
    prep_max: number;
    is_active: boolean;
    image: string | null;
};

export type SalesSummary = {
    date: string;
    revenue: number;
    count: number;
    average: number;
    hours: { label: string; total: number }[];
};

export type OrderSummary = {
    id: number;
    code: string;
    status: 'baru' | 'diproses' | 'siap' | 'selesai' | 'dibatalkan';
    stall: { name: string; location: string };
    total: number;
    summary: string;
    date: string;
};

export type UserRow = {
    id: number;
    name: string;
    email: string;
    role: 'mahasiswa' | 'pedagang' | 'admin';
    is_active: boolean;
    joined: string;
    stall: string | null;
    is_self: boolean;
};
