'use client';

import { useMemo, useState } from 'react';
import { FileCheck2, Search } from 'lucide-react';
import { INITIAL_ADMIN_AUDIT_LOGS } from '@/shared/local-admin-extra-data';

export default function AdminAuditLogsPage() {
  const [query, setQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INITIAL_ADMIN_AUDIT_LOGS.filter((l) => {
      const matchQ =
        !q ||
        l.actor.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.target.toLowerCase().includes(q);
      const matchM = moduleFilter === 'ALL' || l.module === moduleFilter;
      return matchQ && matchM;
    });
  }, [query, moduleFilter]);

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] text-slate-400">Admin / Hậu mãi &amp; Kiểm định / Nhật ký kiểm toán</p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-black tracking-tight text-slate-950">
          <FileCheck2 className="h-6 w-6 text-slate-700" />
          <span>Nhật ký Kiểm toán Hệ thống (Audit Logs)</span>
        </h1>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm người thực hiện, hành động, đối tượng..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
        >
          <option value="ALL">Tất cả phân hệ</option>
          <option value="ORDER">Đơn hàng</option>
          <option value="FINANCE">Tài chính / VietQR</option>
          <option value="RBAC">Người dùng &amp; RBAC</option>
          <option value="COUPON">Mã giảm giá</option>
          <option value="WARRANTY">Bảo hành</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <table className="w-full min-w-[860px] text-left text-xs">
          <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Thời gian</th>
              <th className="px-4 py-3">Người thực hiện</th>
              <th className="px-4 py-3">Phân hệ</th>
              <th className="px-4 py-3">Hành động / Đối tượng</th>
              <th className="px-4 py-3">Thay đổi (Diff)</th>
              <th className="px-4 py-3 text-right">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50/60">
                <td className="whitespace-nowrap px-4 py-3 text-[11px] text-slate-500">{l.time}</td>
                <td className="px-4 py-3">
                  <p className="font-bold text-slate-900">{l.actor}</p>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                    {l.role}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-700">
                    {l.module}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-800">{l.action}</p>
                  <p className="font-mono text-[11px] text-slate-500">{l.target}</p>
                </td>
                <td className="px-4 py-3 font-mono text-[11px] text-slate-600">{l.diff}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-[11px] text-slate-400">
                  {l.ip}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
