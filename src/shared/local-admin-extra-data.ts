export interface AdminCoupon {
  id: string;
  code: string;
  title: string;
  type: 'PERCENT' | 'FIXED';
  value: string; // e.g. "10" for 10% or "50000" for 50.000đ
  minOrder: string;
  maxDiscount: string | null;
  used: number;
  limit: number;
  expiresAt: string;
  active: boolean;
}

export interface AdminChatMessage {
  id: string;
  sender: 'customer' | 'staff';
  text: string;
  time: string;
}

export interface AdminConversation {
  id: string;
  customerName: string;
  email: string;
  orderCode: string | null;
  unread: number;
  lastTime: string;
  online: boolean;
  messages: AdminChatMessage[];
}

export interface AdminReview {
  id: string;
  productName: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
  status: 'PENDING' | 'APPROVED' | 'HIDDEN';
  reply: string | null;
}

export interface AdminWarranty {
  id: string;
  serial: string;
  orderCode: string;
  productName: string;
  customerName: string;
  phone: string;
  purchasedAt: string;
  expiresAt: string;
  status: 'ACTIVE' | 'PROCESSING' | 'COMPLETED' | 'EXPIRED';
  issueNote: string;
}

export interface AdminReturnRequest {
  id: string;
  orderCode: string;
  customerName: string;
  itemName: string;
  refundAmount: string;
  reason: string;
  requestedAt: string;
  status: 'PENDING' | 'APPROVED' | 'REFUNDED' | 'REJECTED';
}

export interface AdminAuditLog {
  id: string;
  actor: string;
  role: 'ADMIN' | 'STAFF' | 'SYSTEM';
  action: string;
  target: string;
  module: 'ORDER' | 'PRODUCT' | 'FINANCE' | 'RBAC' | 'COUPON' | 'WARRANTY';
  ip: string;
  time: string;
  diff: string;
}

export const INITIAL_ADMIN_COUPONS: AdminCoupon[] = [
  {
    id: 'cp-1',
    code: 'WELCOME10',
    title: 'Giảm 10% cho đơn đầu tiên',
    type: 'PERCENT',
    value: '10',
    minOrder: '500000',
    maxDiscount: '200000',
    used: 42,
    limit: 100,
    expiresAt: '31/12/2026',
    active: true,
  },
  {
    id: 'cp-2',
    code: 'VIETQR50K',
    title: 'Ưu đãi thanh toán VietQR',
    type: 'FIXED',
    value: '50000',
    minOrder: '1000000',
    maxDiscount: null,
    used: 18,
    limit: 50,
    expiresAt: '31/12/2026',
    active: true,
  },
  {
    id: 'cp-3',
    code: 'LOGITECH15',
    title: 'Tuần lễ phụ kiện Logitech',
    type: 'PERCENT',
    value: '15',
    minOrder: '1500000',
    maxDiscount: '500000',
    used: 50,
    limit: 50,
    expiresAt: '15/12/2026',
    active: false,
  },
];

export const INITIAL_ADMIN_CONVERSATIONS: AdminConversation[] = [
  {
    id: 'conv-1',
    customerName: 'Hoà Phùng',
    email: 'nhonhoa2007@gmail.com',
    orderCode: 'DH261115282',
    unread: 2,
    lastTime: '21:54',
    online: true,
    messages: [
      { id: 'm1', sender: 'customer', text: 'Shop ơi, mình vừa chuyển khoản VietQR đơn DH261115282 rồi ạ.', time: '21:53' },
      { id: 'm2', sender: 'customer', text: 'Nhờ shop kiểm tra giúp khi nào giao hàng nha.', time: '21:54' },
    ],
  },
  {
    id: 'conv-2',
    customerName: 'Trần Thị Mai',
    email: 'khachhang@gmail.com',
    orderCode: 'DH261129089',
    unread: 1,
    lastTime: '17:28',
    online: true,
    messages: [
      { id: 'm3', sender: 'customer', text: 'Cho mình hỏi iPhone 15 Pro Max có sẵn màu Titan Tự Nhiên không?', time: '17:28' },
    ],
  },
  {
    id: 'conv-3',
    customerName: 'Lê Thu Trang',
    email: 'lethu@gmail.com',
    orderCode: null,
    unread: 0,
    lastTime: 'Hôm qua',
    online: false,
    messages: [
      { id: 'm4', sender: 'customer', text: 'Chuột Logitech Lift bảo hành bao lâu vậy shop?', time: '10:12' },
      { id: 'm5', sender: 'staff', text: 'Chào bạn, sản phẩm bảo hành chính hãng 24 tháng 1 đổi 1 ạ.', time: '10:15' },
    ],
  },
];

export const INITIAL_ADMIN_REVIEWS: AdminReview[] = [
  {
    id: 'rv-1',
    productName: 'Logitech MX Master 3S Wireless',
    customerName: 'Hoàng Việt Anh',
    rating: 5,
    comment: 'Con lăn MagSpeed siêu mượt, pin trâu dùng cả tháng chưa phải sạc. Giao hàng nhanh.',
    createdAt: '18/12/2026',
    status: 'APPROVED',
    reply: 'Cảm ơn bạn đã tin tưởng ủng hộ shop ạ!',
  },
  {
    id: 'rv-2',
    productName: 'Cáp USB-C demo 5K',
    customerName: 'Hoà Phùng',
    rating: 4,
    comment: 'Thanh toán VietQR quét phát khớp đơn ngay, đóng gói gọn gàng.',
    createdAt: '16/12/2026',
    status: 'PENDING',
    reply: null,
  },
  {
    id: 'rv-3',
    productName: 'Logitech Brio 4K Ultra HD Pro Webcam',
    customerName: 'Mạc Thanh Tùng',
    rating: 5,
    comment: 'Hình ảnh nét, thu âm rõ khi họp online. Đáng tiền.',
    createdAt: '14/12/2026',
    status: 'PENDING',
    reply: null,
  },
  {
    id: 'rv-4',
    productName: 'Samsung 15W Super Fast Wireless',
    customerName: 'Tài khoản ẩn danh',
    rating: 1,
    comment: 'Spam quảng cáo link ngoài...',
    createdAt: '12/12/2026',
    status: 'HIDDEN',
    reply: null,
  },
];

export const INITIAL_ADMIN_WARRANTIES: AdminWarranty[] = [
  {
    id: 'wr-1',
    serial: 'SN-LOGI-MX3S-88412',
    orderCode: 'DH261011759',
    productName: 'Logitech MX Master 3S Wireless',
    customerName: 'Chu Ngọc Diệp',
    phone: '0919903927',
    purchasedAt: '11/10/2026',
    expiresAt: '11/10/2028',
    status: 'PROCESSING',
    issueNote: 'Nút click trái đôi khi bị double-click.',
  },
  {
    id: 'wr-2',
    serial: 'SN-LOGI-BRIO-10293',
    orderCode: 'DH261011539',
    productName: 'Logitech Brio 4K Ultra HD Pro Webcam',
    customerName: 'Trần Ngọc Anh',
    phone: '0962209184',
    purchasedAt: '11/10/2026',
    expiresAt: '11/10/2027',
    status: 'ACTIVE',
    issueNote: 'Đang hoạt động bình thường.',
  },
  {
    id: 'wr-3',
    serial: 'SN-SS15W-55109',
    orderCode: 'DH261011653',
    productName: 'Samsung 15W Super Fast Wireless',
    customerName: 'Phan Thanh Tâm',
    phone: '0929224207',
    purchasedAt: '01/10/2025',
    expiresAt: '01/10/2026',
    status: 'EXPIRED',
    issueNote: 'Hết hạn bảo hành tiêu chuẩn 12 tháng.',
  },
];

export const INITIAL_ADMIN_RETURNS: AdminReturnRequest[] = [
  {
    id: 'rt-1',
    orderCode: 'DH261115671',
    customerName: 'Hoà Phùng',
    itemName: 'Cáp USB-C demo 5K',
    refundAmount: '34001',
    reason: 'Đặt nhầm chiều dài cáp, muốn đổi sang loại 2m.',
    requestedAt: '19/12/2026 09:15',
    status: 'PENDING',
  },
  {
    id: 'rt-2',
    orderCode: 'DH261011154',
    customerName: 'Lê Thu Hà',
    itemName: 'Logitech Lift Vertical Ergonomic Mouse',
    refundAmount: '1279000',
    reason: 'Hộp bị móp nhẹ khi vận chuyển GHN.',
    requestedAt: '15/12/2026 14:40',
    status: 'APPROVED',
  },
  {
    id: 'rt-3',
    orderCode: 'DH261011931',
    customerName: 'Dương Gia Bảo',
    itemName: 'Phụ kiện cáp sạc nhanh',
    refundAmount: '224000',
    reason: 'Đã hoàn tiền qua Ví nội bộ SHOP_WALLET.',
    requestedAt: '10/12/2026 16:05',
    status: 'REFUNDED',
  },
];

export const INITIAL_ADMIN_AUDIT_LOGS: AdminAuditLog[] = [
  {
    id: 'log-1',
    actor: 'Nguyễn Văn Vận Hành',
    role: 'STAFF',
    action: 'Cập nhật trạng thái đơn hàng',
    target: 'DH261115282',
    module: 'ORDER',
    ip: '113.160.224.18',
    time: '19/12/2026 21:55',
    diff: 'PENDING -> CONFIRMED (PAID via SePay)',
  },
  {
    id: 'log-2',
    actor: 'SePay Webhook',
    role: 'SYSTEM',
    action: 'Tự động khớp giao dịch VietQR',
    target: 'sepay:99768454',
    module: 'FINANCE',
    ip: '103.90.224.12',
    time: '15/11/2026 21:53',
    diff: '+34.001 ₫ -> DH261115282 (MATCHED)',
  },
  {
    id: 'log-3',
    actor: 'Quản trị viên',
    role: 'ADMIN',
    action: 'Khóa tài khoản vi phạm',
    target: 'hoapn.25ite@vku.udn.vn',
    module: 'RBAC',
    ip: '14.231.112.45',
    time: '14/12/2026 11:20',
    diff: 'blocked: false -> true',
  },
  {
    id: 'log-4',
    actor: 'Quản trị viên',
    role: 'ADMIN',
    action: 'Tạo mã giảm giá mới',
    target: 'VIETQR50K',
    module: 'COUPON',
    ip: '14.231.112.45',
    time: '12/12/2026 09:05',
    diff: 'FIXED 50.000 ₫ | limit: 50',
  },
  {
    id: 'log-5',
    actor: 'Nguyễn Văn Vận Hành',
    role: 'STAFF',
    action: 'Tiếp nhận hồ sơ bảo hành',
    target: 'SN-LOGI-MX3S-88412',
    module: 'WARRANTY',
    ip: '113.160.224.18',
    time: '11/12/2026 15:40',
    diff: 'ACTIVE -> PROCESSING',
  },
];
