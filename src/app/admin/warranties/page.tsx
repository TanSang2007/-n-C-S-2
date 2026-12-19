'use client';

import { useMemo, useState } from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import { INITIAL_ADMIN_WARRANTIES, type AdminWarranty } from '@/shared/local-admin-extra-data';

const STATUS_META: Record<AdminWarranty['status'], { label: string; cls: string }> = {
  ACTIVE: { label: 'Còn hạn', cls: 'bg-emerald-50 text-emerald-700' },
  PROCESSING: { label: 'Đang xử lý', cls: 'bg-amber-50 text-amber-700' },
  COMPLETED: { label: 'Đã trả máy', cls: 'bg-blue-50 text-blue-700' },
  EXPIRED: { label: 'Hết hạn', cls: 'bg-slate-100 text-slate-500' },
};

export default function AdminWarrantiesPage() {
  const [warranties, setWarranties] = useState<AdminWarranty[]>(INITIAL_ADMIN_WARRANTIES);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return warranties.filter(
      (w) =>
        !q ||
        w.serial.toLowerCase().includes(q) ||
        w.orderCode.toLowerCase().includes(q) ||
        w.customerName.toLowerCase().includes(q)
    );
  }, [warranties, query]);

  function setStatus(id: string, status: AdminWarranty['status']) {
    setWarranties((prev) => prev.map((w) => (w.id === id ? { ...w, status } : w)));
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] text-slate-400">Admin / Hậu mãi &amp; Kiểm định / Hồ sơ bảo hành</p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-black tracking-tight text-slate-950">
          <ShieldCheck className="h-6 w-6 text-emerald-600" />
          <span>Quản lý Hồ sơ Bảo hành (Serial / IMEI)</span>
        </h1>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tra cứu Serial/IMEI, mã đơn, tên khách hàng..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <table className="w-full min-w-[860px] text-left text-xs">
          <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Serial / Đơn hàng</th>
              <th className="px-4 py-3">Sản phẩm</th>
              <th className="px-4 py-3">Khách hàng</th>
              <th className="px-4 py-3">Thời hạn</th>
              <th className="px-4 py-3">Ghi chú kỹ thuật</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Cập nhật</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((w) => {
              const meta = STATUS_META[w.status];
              return (
                <tr key={w.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <p className="font-mono font-bold text-slate-900">{w.serial}</p>
                    <p className="text-[11px] text-blue-600">{w.orderCode}</p>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-800">{w.productName}</td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-slate-900">{w.customerName}</p>
                    <p className="text-[11px] text-slate-400">{w.phone}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-[11px] text-slate-600">
                    <p>Mua: {w.purchasedAt}</p>
                    <p className="font-semibold text-emerald-700">Hết: {w.expiresAt}</p>
                  </td>
                  <td className="max-w-[220px] px-4 py-3 text-[11px] text-slate-500">{w.issueNote}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${meta.cls}`}>
                      {meta.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <select
                      value={w.status}
                      onChange={(e) => setStatus(w.id, e.target.value as AdminWarranty['status'])}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700"
                    >
                      <option value="ACTIVE">Còn hạn</option>
                      <option value="PROCESSING">Đang xử lý</option>
                      <option value="COMPLETED">Đã trả máy</option>
                      <option value="EXPIRED">Hết hạn</option>
                    </select>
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
