import Link from 'next/link';
import { getProductVisual } from '@/shared/product-media';

export default function LandingPage() {
  const heroEcosystemArt = getProductVisual('iPhone 15 Pro Max').imageUrl;
  const heroWatchArt = getProductVisual('Apple Watch Series 9').imageUrl;

  return (
    <div className="py-2">
      {/* TRANG CHỦ GIỚI THIỆU TÁCH BẠCH RIÊNG — BẤM VÀO SẼ CHUYỂN SANG TRANG NGƯỜI DÙNG (/shop) */}
      <section className="relative overflow-hidden rounded-[32px] border border-slate-200/70 bg-white px-6 py-12 shadow-sm sm:px-12 sm:py-16">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-violet-600">
            KHÁM PHÁ CÔNG NGHỆ MỖI NGÀY
          </p>

          {/* Cụm trưng bày sản phẩm trung tâm (nền trong suốt, không bị khung vuông đè) */}
          <div className="relative mx-auto mt-8 flex max-w-3xl flex-col items-center justify-center sm:min-h-[290px]">
            {/* 2 khung ảnh lifestyle nền */}
            <div className="grid w-full max-w-xl grid-cols-2 gap-5">
              <Link
                href="/shop"
                className="relative h-48 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-200 via-violet-100 to-slate-300 p-4 text-left shadow-inner transition hover:scale-[1.02]"
              >
                <span className="absolute bottom-3.5 left-4 text-xs font-bold text-slate-700">
                  Luôn kết nối
                </span>
              </Link>
              <Link
                href="/shop"
                className="relative h-48 overflow-hidden rounded-3xl bg-gradient-to-br from-stone-200 via-purple-100 to-slate-200 p-4 text-right shadow-inner transition hover:scale-[1.02]"
              >
                <span className="absolute bottom-3.5 right-4 text-xs font-bold text-slate-700">
                  Công nghệ trong tầm tay
                </span>
              </Link>
            </div>

            {/* Cụm iPhone + Apple Watch + AirPods Pro 2 trong suốt ở chính giữa */}
            <Link
              href="/shop"
              className="z-10 -mt-44 flex items-center justify-center transition-transform duration-300 hover:scale-105 sm:-mt-48"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroEcosystemArt}
                alt="iPhone 15 Pro Max, Apple Watch & AirPods Pro 2"
                className="h-60 w-72 object-contain drop-shadow-2xl"
              />
            </Link>

            {/* Thẻ nổi bên trái: Điện thoại thông minh -> Chuyển sang trang người dùng (/shop) */}
            <Link
              href="/shop?category=dien-thoai-thong-minh"
              className="z-20 mt-4 flex flex-col items-center rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xl transition hover:-translate-y-1 sm:absolute sm:bottom-2 sm:left-2 sm:mt-0 sm:w-44"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={heroEcosystemArt} alt="Điện thoại thông minh" className="h-16 w-28 object-contain" />
              <p className="mt-2 text-xs font-extrabold text-slate-900">Điện thoại thông minh</p>
              <p className="mt-0.5 text-[10px] font-bold text-amber-400">
                ★★★★★ <span className="text-slate-400">(128)</span>
              </p>
            </Link>

            {/* Thẻ nổi bên phải: Đồng hồ thông minh -> Chuyển sang trang người dùng (/shop) */}
            <Link
              href="/shop?category=dong-ho-thong-minh"
              className="z-20 mt-3 flex flex-col items-center rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xl transition hover:-translate-y-1 sm:absolute sm:bottom-2 sm:right-2 sm:mt-0 sm:w-44"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={heroWatchArt} alt="Đồng hồ thông minh" className="h-16 w-28 object-contain" />
              <p className="mt-2 text-xs font-extrabold text-slate-900">Đồng hồ thông minh</p>
              <p className="mt-0.5 text-[10px] font-bold text-amber-400">
                ★★★★★ <span className="text-slate-400">(86)</span>
              </p>
            </Link>
          </div>

          {/* Chấm chuyển slide */}
          <div className="mt-6 flex items-center justify-center gap-1.5">
            <span className="h-1.5 w-6 rounded-full bg-violet-600" />
            <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
            <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
          </div>

          {/* Logo shop. */}
          <div className="mt-5 text-4xl font-black tracking-tight text-slate-950">
            shop<span className="text-violet-600">.</span>
          </div>

          {/* Thanh tìm kiếm dẫn thẳng sang trang mua sắm người dùng (/shop) */}
          <form action="/shop" method="GET" className="mx-auto mt-6 max-w-xl">
            <div className="flex items-center rounded-full border border-slate-200 bg-white p-1.5 pl-5 shadow-md focus-within:border-violet-600">
              <span className="text-sm text-slate-400">🔍</span>
              <input
                name="q"
                placeholder="Bạn đang tìm sản phẩm nào hôm nay?"
                className="w-full bg-transparent px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-600 text-sm font-bold text-white shadow-sm transition hover:bg-violet-700"
              >
                →
              </button>
            </div>
          </form>

          {/* Nút chuyển nhanh vào trang mua sắm người dùng */}
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              href="/shop"
              className="rounded-full bg-slate-950 px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-violet-600"
            >
              Khám phá cửa hàng →
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-slate-200 bg-white px-6 py-2.5 text-xs font-bold text-slate-700 transition hover:border-slate-400"
            >
              Đăng nhập tài khoản
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
