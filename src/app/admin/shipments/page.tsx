'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowLeft, Search, Truck } from 'lucide-react';
import { INITIAL_ADMIN_SHIPMENTS, type AdminShipment } from '@/shared/local-admin-data';
import { formatMoneyVnd, toMoneyVnd } from '@/shared/types/money';

const STATUS_TABS = [
  ['ALL', 'Tất cả (447)'],
  ['READY_TO_PICK', 'Chờ GHN lấy hàng'],
  ['PICKING', 'Đang lấy hàng'],
  ['DELIVERING', 'Đang giao hàng'],
  ['DELIVERED', 'Đã giao thành công'],
  ['RETURNED', 'Chuyển hoàn'],
  ['CANCELLED', 'Đã hủy'],
] as const;

const SHIPMENT_BADGE: Record<AdminShipment['status'], { label: string; cls: string }> = {
  READY_TO_PICK: { label: 'Chờ GHN lấy hàng', cls: 'bg-amber-50 text-amber-700' },
  PICKING: { label: 'Đang lấy hàng', cls: 'bg-blue-50 text-blue-700' },
  DELIVERING: { label: 'Đang giao hàng', cls: 'bg-indigo-50 text-indigo-700' },
  DELIVERED: { label: 'Đã giao thành công', cls: 'bg-emerald-50 text-emerald-700' },
  RETURNED: { label: 'Chuyển hoàn', cls: 'bg-rose-50 text-rose-600' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-slate-100 text-slate-500' },
};

export default function AdminShipmentsPage() {
  const [shipments] = useState<AdminShipment[]>(INITIAL_ADMIN_SHIPMENTS);
  const [tab, setTab] = useState('ALL');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return shipments.filter((s) => {
      const matchTab = tab === 'ALL' || s.status === tab;
      const matchQ =
        !q ||
        s.trackingCode.toLowerCase().includes(q) ||
        s.orderCode.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q);
      return matchTab && matchQ;
    });
  }, [shipments, tab, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-slate-700"
          >
            <ArrowLeft className="h-3 w-3" />
            Quay lại Bảng điều khiển Quản trị
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Truck className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-black text-slate-950">
                Quản lý Vận đơn (GHN Logistics)
              </h1>
              <p className="text-xs text-slate-500">
                Theo dõi hành trình bưu phẩm, mã vận đơn GHN OpenAPI v2 và tiến độ giao nhận
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/admin/orders"
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          Quản lý Đơn hàng
        </Link>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm mã vận đơn GHN, mã đơn, tên khách, số ĐT..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs focus:border-violet-500 focus:bg-white focus:outline-none"
            />
          </div>
          <span className="text-xs text-slate-500">
            Tổng cộng: <strong className="text-slate-900">447</strong> vận đơn
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                tab === key
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <table className="w-full min-w-[900px] text-left text-xs">
          <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Mã vận đơn / Đơn vị</th>
              <th className="px-4 py-3">Đơn hàng liên kết</th>
              <th className="px-4 py-3">Khách hàng &amp; Địa chỉ</th>
              <th className="px-4 py-3">Cước phí / COD</th>
              <th className="px-4 py-3">Trạng thái vận chuyển</th>
              <th className="px-4 py-3">Ngày tạo / Dự kiến</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((s) => {
              const badge = SHIPMENT_BADGE[s.status];
              return (
                <tr key={s.trackingCode} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <p className="font-mono font-bold text-slate-900">{s.trackingCode}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-[10px]">
                      <span className="rounded bg-orange-50 px-1.5 py-0.5 font-bold text-orange-600">
                        GHN
                      </span>
                      <span className="text-slate-400">OpenAPI v2</span>
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-slate-900">{s.orderCode}</p>
                    <p className="whitespace-nowrap text-[11px] text-slate-400">
                      Đơn: {formatMoneyVnd(toMoneyVnd(s.orderAmount))}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-slate-900">{s.customerName}</p>
                    <p className="text-[11px] text-slate-400">{s.phone}</p>
                    <p className="text-[11px] text-slate-400">{s.address}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-700">
                      Cước: {formatMoneyVnd(toMoneyVnd(s.fee))}
                    </p>
                    <p className="text-[11px] text-slate-400">COD: {s.cod}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <p className="text-slate-700">{s.createdAt}</p>
                    <p className="text-[11px] text-violet-600">Giao: {s.expectedDate}</p>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      className="rounded-xl bg-violet-50 px-3 py-1.5 text-[11px] font-bold text-violet-700 hover:bg-violet-100"
                    >
                      Lộ trình
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
