'use client';

import { useState } from 'react';
import { RefreshCcw } from 'lucide-react';
import { INITIAL_ADMIN_RETURNS, type AdminReturnRequest } from '@/shared/local-admin-extra-data';
import { formatMoneyVnd, toMoneyVnd } from '@/shared/types/money';

const RETURN_META: Record<AdminReturnRequest['status'], { label: string; cls: string }> = {
  PENDING: { label: 'Chờ duyệt', cls: 'bg-amber-50 text-amber-700' },
  APPROVED: { label: 'Đã duyệt đổi trả', cls: 'bg-blue-50 text-blue-700' },
  REFUNDED: { label: 'Đã hoàn tiền', cls: 'bg-emerald-50 text-emerald-700' },
  REJECTED: { label: 'Từ chối', cls: 'bg-rose-50 text-rose-600' },
};

export default function AdminReturnsPage() {
  const [items, setItems] = useState<AdminReturnRequest[]>(INITIAL_ADMIN_RETURNS);

  function setStatus(id: string, status: AdminReturnRequest['status']) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, status } : it)));
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] text-slate-400">Admin / Hậu mãi &amp; Kiểm định / Yêu cầu đổi trả</p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-black tracking-tight text-slate-950">
          <RefreshCcw className="h-6 w-6 text-indigo-600" />
          <span>Quản lý Yêu cầu Đổi trả &amp; Hoàn tiền</span>
        </h1>
      </div>

      <div className="space-y-4">
        {items.map((it) => {
          const meta = RETURN_META[it.status];
          return (
            <div key={it.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-black text-slate-950">{it.orderCode}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.cls}`}>
                      {meta.label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {it.customerName} · {it.requestedAt}
                  </p>
                </div>
                <p className="whitespace-nowrap text-base font-black text-blue-600">
                  Hoàn: {formatMoneyVnd(toMoneyVnd(it.refundAmount))}
                </p>
              </div>

              <div className="mt-3 text-xs text-slate-700">
                <p>
                  <span className="font-bold">Sản phẩm: </span>
                  {it.itemName}
                </p>
                <p className="mt-1">
                  <span className="font-bold">Lý do: </span>
                  {it.reason}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setStatus(it.id, 'APPROVED')}
                  className="rounded-lg bg-blue-50 px-3 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-blue-100"
                >
                  Duyệt đổi trả
                </button>
                <button
                  type="button"
                  onClick={() => setStatus(it.id, 'REFUNDED')}
                  className="rounded-lg bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
                >
                  Xác nhận đã hoàn tiền
                </button>
                <button
                  type="button"
                  onClick={() => setStatus(it.id, 'REJECTED')}
                  className="rounded-lg bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-600 hover:bg-rose-100"
                >
                  Từ chối
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
