export interface WishlistItem {
  id: string;
  name: string;
  category: string;
  sku: string;
  price: string;
  originalPrice: string;
  inStock: boolean;
  rating: number;
  sold: number;
  variant: string;
  addedAt: string;
}

export type WalletTxType = 'TOPUP' | 'PAYMENT' | 'REFUND';

export interface WalletTx {
  id: string;
  type: WalletTxType;
  title: string;
  reference: string;
  amount: string; // positive string, sign determined by type
  time: string;
  status: 'COMPLETED' | 'PENDING';
}

export interface ChatMsg {
  id: string;
  sender: 'user' | 'bot' | 'staff';
  text: string;
  time: string;
  orderCode?: string;
}

export const INITIAL_WISHLIST_ITEMS: WishlistItem[] = [
  {
    id: 'wl-1',
    name: 'Logitech MX Master 3S Wireless',
    category: 'Phụ kiện & Thiết bị ngoại vi',
    sku: 'LOGI-MX-3S',
    price: '2390000',
    originalPrice: '2790000',
    inStock: true,
    rating: 4.9,
    sold: 148,
    variant: 'Xám than (Graphite)',
    addedAt: '18/12/2026',
  },
  {
    id: 'wl-2',
    name: 'Logitech Brio 4K Ultra HD Pro Webcam',
    category: 'Phụ kiện & Thiết bị ngoại vi',
    sku: 'LOGI-BRIO-4K',
    price: '3990000',
    originalPrice: '4490000',
    inStock: true,
    rating: 4.8,
    sold: 62,
    variant: 'Đen (Black)',
    addedAt: '15/12/2026',
  },
  {
    id: 'wl-3',
    name: 'Samsung 15W Super Fast Wireless',
    category: 'Phụ kiện & Thiết bị ngoại vi',
    sku: 'SS-15W',
    price: '1290000',
    originalPrice: '1590000',
    inStock: false,
    rating: 4.7,
    sold: 93,
    variant: 'Đen nhám',
    addedAt: '10/12/2026',
  },
];

export const INITIAL_WALLET_TRANSACTIONS: WalletTx[] = [
  {
    id: 'tx-1',
    type: 'TOPUP',
    title: 'Nạp tiền Ví Shop qua VietQR — NAP372698',
    reference: 'NAP372698',
    amount: '140000',
    time: '19/12/2026 14:22',
    status: 'COMPLETED',
  },
  {
    id: 'tx-2',
    type: 'REFUND',
    title: 'Hoàn tiền tự động hủy đơn hàng DH261115671',
    reference: 'DH261115671',
    amount: '34001',
    time: '15/11/2026 22:05',
    status: 'COMPLETED',
  },
  {
    id: 'tx-3',
    type: 'PAYMENT',
    title: 'Thanh toán 1-chạm đơn hàng DH261115671',
    reference: 'DH261115671',
    amount: '34001',
    time: '15/11/2026 21:49',
    status: 'COMPLETED',
  },
];

export const INITIAL_AI_MESSAGES: ChatMsg[] = [
  {
    id: 'ai-1',
    sender: 'bot',
    text: 'Xin chào! Mình là trợ lý mua sắm AI Clawd-Chef. Mình có thể tư vấn chọn sản phẩm, so sánh thông số, kiểm tra mã giảm giá hoặc hướng dẫn thanh toán VietQR / Ví Shop.',
    time: '21:50',
  },
];

export const INITIAL_STAFF_MESSAGES: ChatMsg[] = [
  {
    id: 'st-1',
    sender: 'staff',
    text: 'Chào bạn! Nhân viên CSKH của Shop QR đã sẵn sàng hỗ trợ. Bạn cần kiểm tra đơn hàng, vận đơn GHN hay bảo hành sản phẩm ạ?',
    time: '21:50',
  },
];

export const QUICK_ORDER_CODES = ['DH261129089', 'DH261115282', 'DH261115671'];
