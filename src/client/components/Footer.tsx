'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Footer() {
  const pathname = usePathname();
  if (pathname === '/login' || pathname === '/register') return null;

  return (
    <footer className="mt-16 bg-black text-slate-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <Link href="/" className="text-2xl font-black tracking-tight text-white">
            shop<span className="text-violet-500">.</span>
          </Link>
          <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-400">
            Cửa hàng trực tuyến phong cách hiện đại. Tự động tạo mã VietQR tức thì. Nhanh, tiện lợi, bảo mật.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold text-white">Khám phá</h4>
          <ul className="mt-3 space-y-2 text-xs text-slate-400">
            <li>
              <Link href="/shop" className="transition hover:text-white">
                Tất cả sản phẩm
              </Link>
            </li>
            <li>
              <Link href="/orders" className="transition hover:text-white">
                Đơn hàng
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="transition hover:text-white">
                Danh sách yêu thích
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold text-white">Hỗ trợ</h4>
          <ul className="mt-3 space-y-2 text-xs text-slate-400">
            <li>support@nhonhoadev.id.vn</li>
            <li>1900 xxxx</li>
            <li>Thứ 2 – Thứ 6, 8:00–17:00</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
