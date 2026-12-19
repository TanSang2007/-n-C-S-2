'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCartStore } from '@/client/stores/cart.store';

interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const [user, setUser] = useState<SessionUser | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {});
  }, [pathname]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/');
    router.refresh();
  }

  function handleNavSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  }

  // Ẩn header trên trang đăng nhập / đăng ký để giữ giao diện tối giản giống ảnh 2
  if (pathname === '/login' || pathname === '/register') {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Cụm trái: Logo shop. + Menu điều hướng */}
        <div className="flex items-center gap-6">
          <Link href="/" className="text-2xl font-black tracking-tight text-slate-950">
            shop<span className="text-violet-600">.</span>
          </Link>

          <nav className="hidden items-center gap-5 text-sm font-medium text-slate-600 md:flex">
            <Link
              href="/shop"
              className={`transition hover:text-slate-950 ${
                pathname === '/shop' ? 'font-bold text-violet-600' : ''
              }`}
            >
              Khám phá
            </Link>
            <Link
              href="/shop?promo=1"
              className="flex items-center gap-1.5 transition hover:text-slate-950"
            >
              <span>🎟</span>
              <span>Ưu đãi</span>
            </Link>

            {user && (
              <>
                <Link
                  href="/orders"
                  className={`transition hover:text-slate-950 ${
                    pathname.startsWith('/orders') ? 'font-bold text-violet-600' : ''
                  }`}
                >
                  Đơn hàng
                </Link>
                <Link
                  href="/wishlist"
                  className={`transition hover:text-slate-950 ${
                    pathname === '/wishlist' ? 'font-bold text-violet-600' : ''
                  }`}
                >
                  Yêu thích
                </Link>
                <Link
                  href="/wallet"
                  className={`flex items-center gap-1 transition hover:text-slate-950 ${
                    pathname === '/wallet' ? 'font-bold text-violet-600' : ''
                  }`}
                >
                  <span>💳</span>
                  <span>Ví Shop</span>
                </Link>
                <Link href="/support" className="transition hover:text-slate-950">
                  Chat
                </Link>
              </>
            )}
          </nav>
        </div>

        {/* Thanh tìm kiếm giữa khi đã đăng nhập hoặc đang ở trang mua sắm */}
        {(user || pathname !== '/') && (
          <form onSubmit={handleNavSearch} className="hidden max-w-xs flex-1 lg:flex">
            <div className="flex w-full items-center rounded-full border border-slate-200 bg-slate-50/80 px-3.5 py-1 focus-within:border-violet-600 focus-within:bg-white">
              <span className="text-xs text-slate-400">🔍</span>
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Bạn đang tìm gì hôm nay?"
                className="w-full bg-transparent px-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-600 text-xs font-bold text-white hover:bg-violet-700"
              >
                →
              </button>
            </div>
          </form>
        )}

        {/* Cụm phải: Giỏ hàng + Đăng nhập / Đăng ký (hoặc Tài khoản đã đăng nhập) */}
        <div className="flex items-center gap-3">
          {user && (
            <Link
              href="/wishlist"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100"
              title="Yêu thích"
            >
              <span>♡</span>
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                2
              </span>
            </Link>
          )}

          <Link
            href="/cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-800 transition hover:bg-slate-100"
            title="Giỏ hàng"
          >
            <span className="text-lg">🛒</span>
            {mounted && cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-violet-600 px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href={user.role === 'ADMIN' ? '/admin' : '/profile'}
                className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-slate-800 hover:border-violet-500"
              >
                <span>👤</span>
                <span>{user.name}</span>
              </Link>
              <button
                onClick={handleLogout}
                title="Đăng xuất"
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-rose-600"
              >
                ↪
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-slate-950 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-violet-600"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
