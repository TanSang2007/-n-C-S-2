'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { REVENUE_SERIES_BY_RANGE } from '@/shared/local-admin-data';
import { formatMoneyVnd, toMoneyVnd } from '@/shared/types/money';

type RangeKey = 'today' | '7d' | '30d';

export default function AdminDashboardPage() {
  const [range, setRange] = useState<RangeKey>('30d');
  const [updatedAt, setUpdatedAt] = useState('29/11/2026 · Cập nhật 17:32:27');

  const data = REVENUE_SERIES_BY_RANGE[range];
  const rangeLabel = range === 'today' ? 'hôm nay' : range === '7d' ? '7 ngày' : '30 ngày';

  function handleRefresh() {
    const now = new Date();
    const d = `${String(now.getDate()).padStart(2, '0')}/${String(
      now.getMonth() + 1
    ).padStart(2, '0')}/${now.getFullYear()}`;
    const t = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    setUpdatedAt(`${d} · Cập nhật ${t}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium text-slate-400">{updatedAt}</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-950">
            Tổng quan bán hàng
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Doanh thu, thanh toán và đơn hàng trong một trang.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-100/70 p-1">
            {(
              [
                ['today', 'Hôm nay'],
                ['7d', '7 ngày'],
                ['30d', '30 ngày'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setRange(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  range === key
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
            title="Làm mới số liệu"
          >
            <RefreshCw className="h-4 w-4" />
          </button>

          <Link
            href="/admin/orders"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white transition hover:bg-slate-800"
          >
            <span>Xem đơn hàng</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Bento Grid 2x2 */}
      <section className="grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm md:grid-cols-2">
        <div className="border-b border-slate-100 p-6 md:border-r">
          <p className="text-xs font-medium text-slate-500">Doanh thu {rangeLabel}</p>
          <p className="mt-2 whitespace-nowrap text-3xl font-black tracking-tight text-slate-950">
            {formatMoneyVnd(toMoneyVnd(data.revenue.replace(/\./g, '')))}
          </p>
          <p className="mt-1.5 text-[11px] text-slate-400">Đã thanh toán trong kỳ</p>
        </div>

        <div className="border-b border-slate-100 p-6">
          <p className="text-xs font-medium text-slate-500">Đơn hàng {rangeLabel}</p>
          <p className="mt-2 text-3xl font-black tracking-tight text-slate-950">{data.orders}</p>
          <p className="mt-1.5 text-[11px] text-slate-400">Đơn phát sinh trong kỳ</p>
        </div>

        <div className="border-b border-slate-100 p-6 md:border-b-0 md:border-r">
          <p className="text-xs font-medium text-slate-500">Tỷ lệ khớp VietQR</p>
          <p className="mt-2 text-3xl font-black tracking-tight text-slate-950">100%</p>
          <p className="mt-1.5 text-[11px] text-slate-400">{data.qrMatched}</p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">Đơn đang giao</p>
          <p className="mt-2 text-3xl font-black tracking-tight text-slate-950">{data.shipping}</p>
          <p className="mt-1.5 text-[11px] text-slate-400">Vận đơn GHN đang vận chuyển</p>
        </div>
      </section>

      {/* Biểu đồ Doanh thu theo thời gian */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-bold text-slate-950">Doanh thu theo thời gian</h2>
        <p className="mt-1 text-xs text-slate-400">
          Tiền đã thu từ đơn hàng, chưa trừ hoàn tiền.
        </p>
        <p className="mt-3 whitespace-nowrap text-2xl font-black text-slate-950">
          {formatMoneyVnd(toMoneyVnd(data.revenue.replace(/\./g, '')))}
        </p>

        <div className="mt-6 flex h-56 items-end gap-3">
          <div className="flex h-full flex-col justify-between pb-1 pr-2 text-[10px] font-medium text-slate-400">
            <span>{data.maxLabel}</span>
            <span>{data.midLabel}</span>
            <span>0đ</span>
          </div>

          <div className="relative flex h-full flex-1 items-end justify-between gap-2 border-b border-slate-100 pb-1">
            <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-slate-100" />
            <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-slate-100" />
            {data.bars.map((pct, idx) => (
              <div
                key={idx}
                className="group relative z-10 flex h-full flex-1 items-end justify-center"
              >
                <div
                  style={{ height: `${pct}%` }}
                  className="w-full max-w-[14px] rounded-t-md bg-slate-200 transition-colors group-hover:bg-blue-500"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
