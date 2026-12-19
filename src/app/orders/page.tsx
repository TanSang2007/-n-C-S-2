'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getProductVisual } from '@/shared/product-media';
import { formatMoneyVnd, toMoneyVnd } from '@/shared/types/money';
import { loadLocalOrders, saveLocalOrders, type LocalOrderRecord } from '@/shared/local-orders';

export default function OrdersPage() {
  const [orders, setOrders] = useState<LocalOrderRecord[]>([]);

  useEffect(() => {
    setOrders(loadLocalOrders());
  }, []);

  function handleCancelOrder(code: string) {
    setOrders((prev) => {
      const next = prev.map((o) =>
        o.code === code
          ? { ...o, statusLabel: 'Đã hủy', paymentLabel: 'Đã hủy đơn', cancelled: true }
          : o
      );
      saveLocalOrders(next);
      return next;
    });
  }

  return (
    <div className="space-y-6 py-2">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-950">Đơn hàng của tôi</h1>
        <p className="mt-1 text-xs text-slate-500">
          Theo dõi chi tiết các đơn đặt hàng, lộ trình vận chuyển GHN và quản lý trạng thái
        </p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => {
          const firstItem = order.items[0];
          const itemName = firstItem?.name ?? 'Sản phẩm công nghệ';
          const visual = getProductVisual(itemName);
          const total = toMoneyVnd(order.totalPrice);

          return (
            <div
              key={order.code}
              className="rounded-[26px] border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500">
                    Mã đơn: <span className="font-black text-slate-950">{order.code}</span>
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">🕒 {order.createdAt}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      order.cancelled
                        ? 'bg-rose-50 text-rose-600'
                        : order.paid
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {order.statusLabel}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      order.cancelled
                        ? 'bg-slate-100 text-slate-500'
                        : order.paid
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-orange-50 text-orange-600'
                    }`}
                  >
                    {order.paymentLabel}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50/50 p-3.5">
                <div className="flex items-center gap-3.5">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-white p-1.5 shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={visual.imageUrl} alt={itemName} className="h-full w-full object-contain" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">{itemName}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                      {firstItem?.variantTitle && (
                        <span className="rounded-md bg-slate-200/80 px-2 py-0.5 font-semibold text-slate-700">
                          {firstItem.variantTitle}
                        </span>
                      )}
                      <span className="text-slate-400">
                        Số lượng: {order.items.reduce((s, i) => s + i.quantity, 0)}
                      </span>
                    </div>
                  </div>
                </div>
                <span className="whitespace-nowrap text-sm font-black text-slate-950">{formatMoneyVnd(total)}</span>
              </div>

              <div className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-500">
                🚚 Mã vận đơn GHN và lộ trình giao hàng sẽ tự động cập nhật khi đơn hàng chuyển sang trạng thái{' '}
                <span className="font-bold text-slate-700">Đang xử lý</span>.
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                <div>
                  <p className="text-[11px] text-slate-400">Tổng tiền thanh toán</p>
                  <p className="whitespace-nowrap text-lg font-black text-violet-600">{formatMoneyVnd(total)}</p>
                </div>

                {!order.cancelled && !order.paid && (
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(order.code)}
                      className="rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-bold text-rose-500 transition hover:bg-rose-50"
                    >
                      ⊗ Hủy đơn
                    </button>
                    <Link
                      href={`/payment/${order.code}`}
                      className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-105"
                    >
                      💳 Thanh toán
                    </Link>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
