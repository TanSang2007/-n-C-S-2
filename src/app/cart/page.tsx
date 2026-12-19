'use client';

import Link from 'next/link';
import { useCartStore } from '@/client/stores/cart.store';
import { getProductVisual } from '@/shared/product-media';
import { formatMoneyVnd, toMoneyVnd } from '@/shared/types/money';

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + toMoneyVnd(item.price) * BigInt(item.quantity),
    BigInt(0)
  );

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl py-16 text-center">
        <div className="rounded-[28px] border border-slate-200/80 bg-white p-12 shadow-sm">
          <div className="text-5xl">🛒</div>
          <h1 className="mt-4 text-xl font-black text-slate-950">Giỏ hàng của bạn đang trống</h1>
          <p className="mt-2 text-sm text-slate-500">
            Hãy khám phá các sản phẩm công nghệ mới nhất và thêm vào giỏ nhé.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-violet-600 px-6 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-violet-700"
          >
            Khám phá sản phẩm →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-2">
      <div className="mb-6 flex items-baseline justify-between">
        <h1 className="text-2xl font-black tracking-tight text-slate-950">
          Giỏ hàng <span className="text-base font-medium text-slate-400">({totalItems})</span>
        </h1>
        <button
          onClick={clearCart}
          className="text-xs font-semibold text-slate-400 transition hover:text-rose-600"
        >
          Xóa tất cả
        </button>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Danh sách sản phẩm bên trái */}
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => {
            const visual = getProductVisual(item.name);
            const unitPrice = toMoneyVnd(item.price);
            const lineTotal = unitPrice * BigInt(item.quantity);

            return (
              <div
                key={item.key}
                className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-nowrap sm:p-5"
              >
                <div className="flex items-center gap-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-50 p-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={visual.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div>
                    <Link
                      href={`/products/${item.productId}`}
                      className="text-sm font-extrabold text-slate-900 hover:text-violet-600"
                    >
                      {item.name}
                    </Link>
                    <div className="mt-1.5">
                      <span className="inline-block rounded-lg bg-violet-50 px-2.5 py-0.5 text-[11px] font-bold text-violet-700">
                        Phân loại: {item.variantTitle ?? '256GB Natural Titanium'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-slate-400">
                      {formatMoneyVnd(unitPrice)}
                    </p>
                  </div>
                </div>

                <div className="flex w-full items-center justify-between gap-6 sm:w-auto sm:justify-end">
                  {/* Cụm tăng giảm số lượng bo tròn */}
                  <div className="flex items-center rounded-full border border-slate-200 bg-slate-50 px-1 py-1">
                    <button
                      type="button"
                      onClick={() =>
                        item.quantity > 1
                          ? updateQuantity(item.key, item.quantity - 1)
                          : removeItem(item.key)
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-slate-600 transition hover:bg-white"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-xs font-extrabold text-slate-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-slate-600 transition hover:bg-white"
                    >
                      +
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="min-w-[96px] text-right text-sm font-black text-slate-950">
                      {formatMoneyVnd(lineTotal)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      title="Xóa sản phẩm"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      🗑
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tóm tắt đơn hàng bên phải */}
        <aside className="rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-4">
          <h2 className="text-base font-black text-slate-950">Tóm tắt đơn hàng</h2>

          <div className="mt-5 space-y-3 border-b border-slate-100 pb-4 text-xs">
            <div className="flex items-center justify-between text-slate-500">
              <span>Tạm tính ({totalItems} sản phẩm)</span>
              <span className="font-bold text-slate-900">{formatMoneyVnd(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-slate-500">
              <span>Phí vận chuyển</span>
              <span className="font-bold text-slate-900">Miễn phí</span>
            </div>
          </div>

          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-sm font-bold text-slate-950">Tổng cộng</span>
            <span className="text-xl font-black text-slate-950">{formatMoneyVnd(subtotal)}</span>
          </div>

          <Link
            href="/checkout"
            className="mt-3 block text-xs font-semibold text-violet-600 underline underline-offset-2 hover:text-violet-700"
          >
            Khám phá mã giảm giá trước khi thanh toán
          </Link>

          <Link
            href="/checkout"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition hover:brightness-105"
          >
            <span>Thanh toán</span>
            <span>→</span>
          </Link>
        </aside>
      </div>
    </div>
  );
}
