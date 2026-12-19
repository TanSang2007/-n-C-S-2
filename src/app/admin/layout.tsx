'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  Activity,
  Bell,
  ChevronLeft,
  CreditCard,
  ExternalLink,
  FileCheck2,
  LayoutGrid,
  Menu,
  MessageSquare,
  Package,
  RefreshCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  Truck,
  Users,
} from 'lucide-react';

interface NavGroup {
  label: string;
  items: { label: string; href: string; icon: React.ComponentType<{ className?: string }> }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'TỔNG QUAN',
    items: [
      { label: 'Bảng điều khiển', href: '/admin', icon: LayoutGrid },
      { label: 'Vận hành hệ thống', href: '/admin/operations', icon: Activity },
    ],
  },
  {
    label: 'BÁN HÀNG & KHO',
    items: [
      { label: 'Đơn hàng', href: '/admin/orders', icon: ShoppingBag },
      { label: 'Vận đơn GHN', href: '/admin/shipments', icon: Truck },
      { label: 'Sản phẩm & Biến thể', href: '/admin/products', icon: Package },
    ],
  },
  {
    label: 'TÀI CHÍNH & ƯU ĐÃI',
    items: [
      { label: 'Đối soát VietQR', href: '/admin/transactions', icon: CreditCard },
      { label: 'Mã giảm giá (Coupon)', href: '/admin/coupons', icon: Tag },
    ],
  },
  {
    label: 'KHÁCH HÀNG & CSKH',
    items: [
      { label: 'Khách hàng & RBAC', href: '/admin/customers', icon: Users },
      { label: 'Tin nhắn trực tuyến', href: '/admin/chat', icon: MessageSquare },
      { label: 'Đánh giá sản phẩm', href: '/admin/reviews', icon: Star },
    ],
  },
  {
    label: 'HẬU MÃI & KIỂM ĐỊNH',
    items: [
      { label: 'Hồ sơ bảo hành', href: '/admin/warranties', icon: ShieldCheck },
      { label: 'Yêu cầu đổi trả', href: '/admin/returns', icon: RefreshCcw },
      { label: 'Nhật ký kiểm toán', href: '/admin/audit-logs', icon: FileCheck2 },
    ],
  },
];

function getBreadcrumb(pathname: string): string[] {
  if (pathname === '/admin') return ['Admin', 'Bảng điều khiển'];
  if (pathname.startsWith('/admin/operations')) return ['Admin', 'Quản trị'];
  if (pathname.startsWith('/admin/orders')) return ['Admin', 'Bán hàng & Kho', 'Đơn hàng'];
  if (pathname.startsWith('/admin/shipments')) return ['Admin', 'Bán hàng & Kho', 'Vận đơn GHN'];
  if (pathname.startsWith('/admin/products')) return ['Admin', 'Bán hàng & Kho', 'Sản phẩm & Biến thể'];
  if (pathname.startsWith('/admin/transactions')) return ['Admin', 'Tài chính & Ưu đãi', 'Đối soát VietQR'];
  if (pathname.startsWith('/admin/coupons')) return ['Admin', 'Tài chính & Ưu đãi', 'Mã giảm giá (Coupon)'];
  if (pathname.startsWith('/admin/customers')) return ['Admin', 'Khách hàng & CSKH', 'Khách hàng & RBAC'];
  if (pathname.startsWith('/admin/chat')) return ['Admin', 'Khách hàng & CSKH', 'Tin nhắn trực tuyến'];
  if (pathname.startsWith('/admin/reviews')) return ['Admin', 'Khách hàng & CSKH', 'Đánh giá sản phẩm'];
  if (pathname.startsWith('/admin/warranties')) return ['Admin', 'Hậu mãi & Kiểm định', 'Hồ sơ bảo hành'];
  if (pathname.startsWith('/admin/returns')) return ['Admin', 'Hậu mãi & Kiểm định', 'Yêu cầu đổi trả'];
  if (pathname.startsWith('/admin/audit-logs')) return ['Admin', 'Hậu mãi & Kiểm định', 'Nhật ký kiểm toán'];
  return ['Admin', 'Bảng điều khiển'];
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const crumbs = getBreadcrumb(pathname);

  return (
    <div className="flex min-h-screen bg-[#F5F7FA] text-slate-900">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-[240px]' : 'w-0 overflow-hidden'
        } sticky top-0 hidden h-screen shrink-0 flex-col border-r border-slate-200/80 bg-white transition-all duration-200 md:flex`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-sm font-black text-white">
              S
            </span>
            <span className="text-lg font-black tracking-tight text-slate-950">
              shop<span className="text-blue-600">.</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            title="Thu gọn"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-3 text-[10px] font-bold tracking-wider text-slate-400">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active =
                    item.href === '/admin'
                      ? pathname === '/admin'
                      : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? 'bg-slate-100 text-slate-950'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-slate-500" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-950"
          >
            <ExternalLink className="h-4 w-4" />
            <span>Xem cửa hàng</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              title="Đóng/mở menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="hidden items-center gap-1.5 text-xs text-slate-400 sm:flex">
              {crumbs.map((crumb, idx) => (
                <span key={crumb} className="flex items-center gap-1.5">
                  {idx > 0 && <span>/</span>}
                  <span
                    className={
                      idx === crumbs.length - 1
                        ? 'font-bold text-slate-900'
                        : 'font-medium text-slate-500'
                    }
                  >
                    {crumb}
                  </span>
                </span>
              ))}
            </div>

            <div className="relative ml-2 hidden w-64 md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                placeholder="Tìm đơn hàng hoặc sản phẩm..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>Có mạng</span>
            </span>
            <button
              type="button"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              title="Thông báo"
            >
              <Bell className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
