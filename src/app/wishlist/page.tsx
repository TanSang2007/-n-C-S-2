'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, Check, Heart, ShoppingCart, Star, Trash2 } from 'lucide-react';
import { INITIAL_WISHLIST_ITEMS, type WishlistItem } from '@/shared/local-storefront-data';
import { formatMoneyVnd, toMoneyVnd } from '@/shared/types/money';

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>(INITIAL_WISHLIST_ITEMS);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  function removeItem(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function clearAll() {
    setItems([]);
  }

  function addToCart(id: string) {
    setAddedIds((prev) => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [id]: false }));
    }, 1800);
  }

  return (
    <div className="min-h-screen bg-[#F7F7FB] px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-violet-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Quay lại Khám phá</span>
            </Link>
            <div className="mt-2 flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                <Heart className="h-5 w-5 fill-violet-600 text-violet-600" />
              </span>
              <div>
                <h1 className="text-2xl font-black tracking-tight text-slate-950">
                  Sản phẩm yêu thích
                </h1>
                <p className="text-xs text-slate-500">
                  Bạn đang lưu <strong className="text-violet-700">{items.length}</strong> sản phẩm để theo dõi giá &amp; tồn kho
                </p>
              </div>
            </div>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Xóa tất cả</span>
            </button>
          )}
        </div>

        {/* Empty state */}
        {items.length === 0 ? (
          <div className="rounded-3xl border border-slate-200/80 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <Heart className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-lg font-black text-slate-950">
              Danh sách yêu thích đang trống
            </h2>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
              Hãy nhấn biểu tượng trái tim trên các sản phẩm bạn quan tâm để lưu lại và đặt hàng nhanh khi có ưu đãi.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-violet-700"
            >
              <span>Khám phá sản phẩm ngay</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const price = toMoneyVnd(item.price);
              const original = toMoneyVnd(item.originalPrice);
              const discountPct =
                original > price && original > BigInt(0)
                  ? Number(((original - price) * BigInt(100)) / original)
                  : 0;
              const isAdded = Boolean(addedIds[item.id]);

              return (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md"
                >
                  <div className="relative flex h-44 items-center justify-center bg-gradient-to-br from-slate-50 to-violet-50/60 p-4">
                    <span className="rounded-xl bg-white px-4 py-2 text-[11px] font-bold text-slate-400 shadow-sm">
                      {item.sku}
                    </span>

                    {discountPct > 0 && (
                      <span className="absolute left-3 top-3 rounded-full bg-rose-500 px-2.5 py-0.5 text-[10px] font-black text-white">
                        -{discountPct}%
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      title="Bỏ khỏi yêu thích"
                      className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white text-rose-500 shadow-sm transition hover:bg-rose-50"
                    >
                      <Heart className="h-4 w-4 fill-rose-500" />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-violet-600">
                      {item.category}
                    </p>
                    <h2 className="mt-1 line-clamp-2 text-sm font-bold text-slate-950">
                      {item.name}
                    </h2>
                    <p className="mt-1 text-[11px] text-slate-500">Phân loại: {item.variant}</p>

                    <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-0.5 font-bold text-amber-500">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {item.rating}
                      </span>
                      <span>·</span>
                      <span>Đã bán {item.sold}</span>
                      <span>·</span>
                      <span
                        className={
                          item.inStock
                            ? 'font-semibold text-emerald-600'
                            : 'font-semibold text-rose-500'
                        }
                      >
                        {item.inStock ? 'Còn hàng' : 'Tạm hết'}
                      </span>
                    </div>

                    <div className="mt-auto pt-4">
                      <div className="flex items-baseline gap-2">
                        <span className="whitespace-nowrap text-base font-black text-violet-700">
                          {formatMoneyVnd(price)}
                        </span>
                        {original > price && (
                          <span className="whitespace-nowrap text-[11px] text-slate-400 line-through">
                            {formatMoneyVnd(original)}
                          </span>
                        )}
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          disabled={!item.inStock}
                          onClick={() => addToCart(item.id)}
                          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                            !item.inStock
                              ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                              : isAdded
                              ? 'bg-emerald-600 text-white'
                              : 'bg-violet-600 text-white hover:bg-violet-700'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Đã thêm giỏ</span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="h-3.5 w-3.5" />
                              <span>{item.inStock ? 'Thêm vào giỏ' : 'Hết hàng'}</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500"
                          title="Xóa"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
