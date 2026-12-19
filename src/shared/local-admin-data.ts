export type AdminOrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPING' | 'COMPLETED' | 'CANCELLED';
export type AdminPaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED';

export interface AdminOrder {
  code: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  itemName: string;
  quantity: number;
  amount: string;
  status: AdminOrderStatus;
  paymentStatus: AdminPaymentStatus;
}

export interface AdminProduct {
  id: string;
  name: string;
  description: string;
  category: string;
  variantsCount: number;
  price: string;
  stock: number;
  active: boolean;
  sku?: string;
}

export interface AdminTransaction {
  id: string;
  orderCode: string | null;
  customerName: string | null;
  amount: string;
  gateway: string;
  memo: string;
  time: string;
  status: 'MATCHED' | 'PENDING_REVIEW';
}

export interface AdminShipment {
  trackingCode: string;
  orderCode: string;
  orderAmount: string;
  customerName: string;
  phone: string;
  address: string;
  fee: string;
  cod: string;
  status: 'READY_TO_PICK' | 'PICKING' | 'DELIVERING' | 'DELIVERED' | 'RETURNED' | 'CANCELLED';
  createdAt: string;
  expectedDate: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: 'CUSTOMER' | 'STAFF' | 'ADMIN';
  blocked: boolean;
  otpVerified: boolean;
  ordersCount: number;
  totalSpent: string;
  createdAt: string;
}

export const INITIAL_ADMIN_ORDERS: AdminOrder[] = [
  {
    code: 'DH261129089',
    createdAt: '29/11/2026 17:25',
    customerName: 'Trần Thị Mai',
    phone: '0912345678',
    email: 'khachhang@gmail.com',
    address: '123 Nguyễn Văn Linh, Phường Hải Châu, Quận Hải Châu, Đà Nẵng',
    itemName: 'iPhone 15 Pro Max',
    quantity: 1,
    amount: '29990000',
    status: 'PENDING',
    paymentStatus: 'UNPAID',
  },
  {
    code: 'DH261115282',
    createdAt: '15/11/2026 21:53',
    customerName: 'Hoà Phùng',
    phone: '+84325266490',
    email: 'nhonhoa2007@gmail.com',
    address: '470 Trần Đại Nghĩa, Phường Hoà Hải, Quận Ngũ Hành Sơn, Đà Nẵng',
    itemName: 'Cáp USB-C demo 5K',
    quantity: 1,
    amount: '34001',
    status: 'CONFIRMED',
    paymentStatus: 'PAID',
  },
  {
    code: 'DH261115671',
    createdAt: '15/11/2026 21:49',
    customerName: 'Hoà Phùng',
    phone: '+84325266490',
    email: 'nhonhoa2007@gmail.com',
    address: '470 Trần Đại Nghĩa, Phường Hoà Hải, Quận Ngũ Hành Sơn, Đà Nẵng',
    itemName: 'Cáp USB-C demo 5K',
    quantity: 1,
    amount: '34001',
    status: 'CONFIRMED',
    paymentStatus: 'PAID',
  },
];

export const INITIAL_ADMIN_PRODUCTS: AdminProduct[] = [
  {
    id: 'prod-test',
    name: 'test',
    description: 'Chưa có mô tả',
    category: 'điện tử',
    variantsCount: 0,
    price: '100000',
    stock: 10,
    active: true,
    sku: 'TEST-01',
  },
  {
    id: 'prod-abc',
    name: 'abc',
    description: 'Chưa có mô tả',
    category: 'điện tử',
    variantsCount: 0,
    price: '100000',
    stock: 10,
    active: true,
    sku: 'ABC-01',
  },
  {
    id: 'prod-usbc-5k',
    name: 'Cáp USB-C demo 5K',
    description: 'DỮ LIỆU DEMO: Sản phẩm giá 5.000đ dùng thử...',
    category: 'Phụ kiện & Thiết bị ngoại vi',
    variantsCount: 1,
    price: '5000',
    stock: 93,
    active: true,
    sku: 'USBC-5K',
  },
  {
    id: 'prod-logi-lift',
    name: 'Logitech Lift Vertical Ergonomic Mouse',
    description: 'DỮ LIỆU DEMO: Giá, tồn kho, thông số, bảo hành...',
    category: 'Phụ kiện & Thiết bị ngoại vi',
    variantsCount: 1,
    price: '1490000',
    stock: 35,
    active: true,
    sku: 'LOGI-LIFT',
  },
  {
    id: 'prod-logi-brio',
    name: 'Logitech Brio 4K Ultra HD Pro Webcam',
    description: 'DỮ LIỆU DEMO: Giá, tồn kho, thông số, bảo hành...',
    category: 'Phụ kiện & Thiết bị ngoại vi',
    variantsCount: 1,
    price: '3990000',
    stock: 20,
    active: true,
    sku: 'LOGI-BRIO-4K',
  },
  {
    id: 'prod-logi-mx-mech',
    name: 'Logitech MX Mechanical Wireless...',
    description: 'DỮ LIỆU DEMO: Giá, tồn kho, thông số, bảo hành...',
    category: 'Phụ kiện & Thiết bị ngoại vi',
    variantsCount: 1,
    price: '3690000',
    stock: 25,
    active: true,
    sku: 'LOGI-MX-MECH',
  },
  {
    id: 'prod-logi-mx-3s',
    name: 'Logitech MX Master 3S Wireless...',
    description: 'DỮ LIỆU DEMO: Giá, tồn kho, thông số, bảo hành...',
    category: 'Phụ kiện & Thiết bị ngoại vi',
    variantsCount: 1,
    price: '2390000',
    stock: 45,
    active: true,
    sku: 'LOGI-MX-3S',
  },
  {
    id: 'prod-ss-15w',
    name: 'Samsung 15W Super Fast Wireless...',
    description: 'DỮ LIỆU DEMO: Giá, tồn kho, thông số, bảo hành...',
    category: 'Phụ kiện & Thiết bị ngoại vi',
    variantsCount: 1,
    price: '1290000',
    stock: 40,
    active: true,
    sku: 'SS-15W',
  },
];

export const INITIAL_ADMIN_TRANSACTIONS: AdminTransaction[] = [
  {
    id: 'sepay:99768454',
    orderCode: 'DH261115282',
    customerName: 'Hoà Phùng',
    amount: '34001',
    gateway: 'MBBank',
    memo: 'MBVCB.17061617409.682320.DH261115282.CT tu 10403024...',
    time: '15/11/2026 21:53',
    status: 'MATCHED',
  },
  {
    id: 'sepay:99767309',
    orderCode: 'DH261115671',
    customerName: 'Hoà Phùng',
    amount: '34001',
    gateway: 'MBBank',
    memo: 'MBVCB.17061573681.654242.DH261115671.CT tu 10403024...',
    time: '15/11/2026 21:49',
    status: 'MATCHED',
  },
  {
    id: 'sepay:99759955',
    orderCode: 'DH261115902',
    customerName: 'Hoà Phùng',
    amount: '34001',
    gateway: 'MBBank',
    memo: 'MBVCB.17061228536.416022.DH261115902.CT tu 10403024...',
    time: '15/11/2026 21:22',
    status: 'MATCHED',
  },
  {
    id: 'sepay:99759270',
    orderCode: 'DH261115333',
    customerName: 'Hoà Phùng',
    amount: '34001',
    gateway: 'MBBank',
    memo: 'MBVCB.17061196504.388324.DH261115333.CT tu 10403024...',
    time: '15/11/2026 21:19',
    status: 'MATCHED',
  },
  {
    id: 'cmwhmut5e001clyys9rb9ai1h',
    orderCode: null,
    customerName: null,
    amount: '150000',
    gateway: 'SHOP_WALLET',
    memo: 'Thanh toán qua Ví nội bộ: DHC179473495886002F77748',
    time: '15/11/2026 16:29',
    status: 'MATCHED',
  },
  {
    id: 'cmwbznnh9001clyhhry9x4myq',
    orderCode: null,
    customerName: null,
    amount: '150000',
    gateway: 'SHOP_WALLET',
    memo: 'Thanh toán qua Ví nội bộ: DHC1794393662871A73718A4',
    time: '11/11/2026 17:41',
    status: 'MATCHED',
  },
  {
    id: 'cmwbzlnsd001cly9wmmn2pf3a',
    orderCode: null,
    customerName: null,
    amount: '150000',
    gateway: 'SHOP_WALLET',
    memo: 'Thanh toán qua Ví nội bộ: DHC17943935699615436F185',
    time: '11/11/2026 17:39',
    status: 'MATCHED',
  },
];

export const INITIAL_ADMIN_SHIPMENTS: AdminShipment[] = [
  {
    trackingCode: 'GHNMV3IYUUT001',
    orderCode: 'DH261011539',
    orderAmount: '1848000',
    customerName: 'Trần Ngọc Anh',
    phone: '0962209184',
    address: '28 Xô Viết Nghệ Tĩnh, Quận Cầu Giấy, Đà Nẵng',
    fee: '0',
    cod: '0 đ (Đã thanh toán)',
    status: 'PICKING',
    createdAt: '11/10/2026',
    expectedDate: '15/10/2026',
  },
  {
    trackingCode: 'GHNMV3IYUYI060',
    orderCode: 'DH261011759',
    orderAmount: '4070000',
    customerName: 'Chu Ngọc Diệp',
    phone: '0919903927',
    address: '181 Nguyễn Huệ, Quận Cầu Giấy, Đà Nẵng',
    fee: '0',
    cod: '0 đ (Đã thanh toán)',
    status: 'PICKING',
    createdAt: '11/10/2026',
    expectedDate: '14/10/2026',
  },
  {
    trackingCode: 'GHNMV3IYUW7026',
    orderCode: 'DH261011154',
    orderAmount: '1279000',
    customerName: 'Lê Thu Hà',
    phone: '0965918823',
    address: '73 Hùng Vương, Quận 1, Hà Nội',
    fee: '0',
    cod: '0 đ (Đã thanh toán)',
    status: 'READY_TO_PICK',
    createdAt: '11/10/2026',
    expectedDate: '13/10/2026',
  },
  {
    trackingCode: 'GHNMV3IY8ZZ017',
    orderCode: 'DH261011027',
    orderAmount: '790000',
    customerName: 'Lê Thu Hà',
    phone: '0966299474',
    address: '181 Trần Phú, Quận Hải Châu, TP. Hồ Chí Minh',
    fee: '0',
    cod: '0 đ (Đã thanh toán)',
    status: 'PICKING',
    createdAt: '11/10/2026',
    expectedDate: '14/10/2026',
  },
  {
    trackingCode: 'GHNMV3IYUW6025',
    orderCode: 'DH261011931',
    orderAmount: '224000',
    customerName: 'Dương Gia Bảo',
    phone: '0939889298',
    address: '114 Trần Phú, Quận 7, Hà Nội',
    fee: '30000',
    cod: '0 đ (Đã thanh toán)',
    status: 'PICKING',
    createdAt: '11/10/2026',
    expectedDate: '13/10/2026',
  },
  {
    trackingCode: 'GHNMV3IY92B050',
    orderCode: 'DH261011653',
    orderAmount: '548000',
    customerName: 'Phan Thanh Tâm',
    phone: '0929224207',
    address: '25 Nguyễn Văn Linh, Quận 7, TP. Hồ Chí Minh',
    fee: '0',
    cod: '548.000 đ',
    status: 'DELIVERED',
    createdAt: '11/10/2026',
    expectedDate: '14/10/2026',
  },
];

export const INITIAL_ADMIN_USERS: AdminUser[] = [
  {
    id: 'u-1',
    name: 'PHÙNG NHƠN HÒA',
    email: 'hoapn.25ite@vku.udn.vn',
    phone: null,
    role: 'CUSTOMER',
    blocked: true,
    otpVerified: true,
    ordersCount: 2,
    totalSpent: '0',
    createdAt: '25/10/2026 14:42',
  },
  {
    id: 'u-2',
    name: 'Mạc Thanh Tùng',
    email: 'khach24@demo.vn',
    phone: '0967629289',
    role: 'CUSTOMER',
    blocked: false,
    otpVerified: true,
    ordersCount: 15,
    totalSpent: '26818000',
    createdAt: '24/10/2026 16:20',
  },
  {
    id: 'u-3',
    name: 'Hoàng Việt Anh',
    email: 'khach12@demo.vn',
    phone: '0911707497',
    role: 'CUSTOMER',
    blocked: false,
    otpVerified: true,
    ordersCount: 20,
    totalSpent: '30132000',
    createdAt: '23/10/2026 13:32',
  },
  {
    id: 'u-4',
    name: 'Nguyễn Văn Vận Hành',
    email: 'staff@shop.com',
    phone: null,
    role: 'STAFF',
    blocked: false,
    otpVerified: true,
    ordersCount: 0,
    totalSpent: '0',
    createdAt: '11/10/2026 14:21',
  },
  {
    id: 'u-5',
    name: 'Hoà Phùng',
    email: 'nhonhoa2007@gmail.com',
    phone: null,
    role: 'CUSTOMER',
    blocked: false,
    otpVerified: true,
    ordersCount: 35,
    totalSpent: '26766005',
    createdAt: '02/10/2026 09:22',
  },
  {
    id: 'u-6',
    name: 'Lê Thu Trang',
    email: 'lethu@gmail.com',
    phone: null,
    role: 'CUSTOMER',
    blocked: false,
    otpVerified: true,
    ordersCount: 18,
    totalSpent: '13613000',
    createdAt: '02/10/2026 09:09',
  },
];

export const REVENUE_SERIES_BY_RANGE = {
  today: {
    revenue: '34.001',
    orders: 1,
    qrMatched: '1 / 1 giao dịch đã khớp',
    shipping: 4,
    bars: [22, 48, 35, 68, 42, 75, 58, 84, 62, 70, 50, 88],
    maxLabel: '500k',
    midLabel: '250k',
  },
  '7d': {
    revenue: '102.003',
    orders: 7,
    qrMatched: '12 / 12 giao dịch đã khớp',
    shipping: 12,
    bars: [45, 62, 38, 74, 55, 81, 67, 49, 78, 86, 60, 72],
    maxLabel: '12.5tr',
    midLabel: '6.3tr',
  },
  '30d': {
    revenue: '136.004',
    orders: 11,
    qrMatched: '16 / 16 giao dịch đã khớp',
    shipping: 17,
    bars: [58, 82, 30, 58, 76, 50, 36, 66, 60, 96, 68, 44],
    maxLabel: '41.5tr',
    midLabel: '20.8tr',
  },
} as const;
