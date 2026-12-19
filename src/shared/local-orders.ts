export interface LocalOrderItem {
  productId: string;
  name: string;
  variantTitle?: string;
  quantity: number;
  unitPrice: string;
}

export interface LocalOrderRecord {
  code: string;
  createdAt: string;
  statusLabel: string;
  paymentLabel: string;
  paymentMethod: 'VIETQR' | 'WALLET';
  totalPrice: string;
  shippingAddress: string;
  note?: string;
  items: LocalOrderItem[];
  cancelled?: boolean;
  paid?: boolean;
}

const STORAGE_KEY = 'shopqr_local_orders_v1';

export const DEFAULT_SEED_ORDERS: LocalOrderRecord[] = [
  {
    code: 'DH261129089',
    createdAt: '29/11/2026 17:25',
    statusLabel: 'Chờ thanh toán',
    paymentLabel: 'Chưa thanh toán',
    paymentMethod: 'VIETQR',
    totalPrice: '29990000',
    shippingAddress: '123 Nguyễn Văn Linh, Phường Hải Châu, Quận Hải Châu, Đà Nẵng',
    items: [
      {
        productId: 'prod-iphone-15-pro-max',
        name: 'iPhone 15 Pro Max',
        variantTitle: '256GB Natural Titanium',
        quantity: 1,
        unitPrice: '29990000',
      },
    ],
  },
];

export function loadLocalOrders(): LocalOrderRecord[] {
  if (typeof window === 'undefined') return DEFAULT_SEED_ORDERS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SEED_ORDERS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SEED_ORDERS;
  } catch {
    return DEFAULT_SEED_ORDERS;
  }
}

export function saveLocalOrders(orders: LocalOrderRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage quota errors
  }
}

export function upsertLocalOrder(order: LocalOrderRecord): LocalOrderRecord[] {
  const existing = loadLocalOrders().filter((o) => o.code !== order.code);
  const next = [order, ...existing];
  saveLocalOrders(next);
  return next;
}

export function findLocalOrder(code: string): LocalOrderRecord | null {
  const orders = loadLocalOrders();
  return orders.find((o) => o.code.toLowerCase() === code.toLowerCase()) ?? null;
}
