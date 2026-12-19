'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, CreditCard, ExternalLink, PlusCircle, Search } from 'lucide-react';
import { INITIAL_ADMIN_TRANSACTIONS, type AdminTransaction } from '@/shared/local-admin-data';
import { formatMoneyVnd, toMoneyVnd } from '@/shared/types/money';

export default function AdminTransactionsPage() {
  const [transactions] = useState<AdminTransaction[]>(INITIAL_ADMIN_TRANSACTIONS);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter(
      (t) =>
        !q ||
        t.id.toLowerCase().includes(q) ||
        (t.orderCode ?? '').toLowerCase().includes(q) ||
        (t.customerName ?? '').toLowerCase().includes(q)
    );
  }, [transactions, query]);

  // Sửa lỗi cộng chuỗi gây tràn số bằng phép cộng BigInt chuẩn xác
  const totalReconciled = useMemo(
    () =>
      transactions.reduce(
        (sum, t) => sum + toMoneyVnd(t.amount),
        BigInt(0)
      ),
    [transactions]
  );

  const matchedCount = transactions.filter((t) => t.status === 'MATCHED').length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] text-slate-400">Admin / Đối soát giao dịch VietQR</p>
          <h1 className="mt-1 flex items-center gap-2 text-2xl font-black tracking-tight text-slate-950">
            <CreditCard className="h-6 w-6 text-blue-600" />
            <span>Đối soát Giao dịch Ngân hàng &amp; VietQR</span>
          </h1>
        </div>

        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-700"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Đối soát thủ công / Khớp đơn</span>
        </button>
      </div>

      {/* 3 KPI cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-slate-400">Tổng giao dịch</p>
          <p className="mt-1 text-2xl font-black text-slate-950">{transactions.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-slate-400">Đã xác thực thành công</p>
          <p className="mt-1 text-2xl font-black text-emerald-600">{matchedCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-slate-400">Tổng tiền đối soát</p>
          <p className="mt-1 whitespace-nowrap text-2xl font-black text-blue-600">
            {formatMoneyVnd(totalReconciled)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm mã giao dịch, mã đơn, người gửi..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>
        <select className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700">
          <option>Tất cả trạng thái</option>
          <option>Khớp tiền</option>
          <option>Chờ đối soát</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <table className="w-full min-w-[860px] text-left text-xs">
          <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Mã GD ngân hàng</th>
              <th className="px-4 py-3">Đơn hàng</th>
              <th className="px-4 py-3">Số tiền nhận</th>
              <th className="px-4 py-3">Ngân hàng &amp; Người gửi</th>
              <th className="px-4 py-3">Nội dung chuyển khoản</th>
              <th className="px-4 py-3">Thời gian</th>
              <th className="px-4 py-3 text-right">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((tx) => (
              <tr key={tx.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 font-mono text-[11px] font-bold text-slate-800">
                  {tx.id}
                </td>
                <td className="px-4 py-3">
                  {tx.orderCode ? (
                    <div>
                      <p className="flex items-center gap-1 font-bold text-blue-600">
                        <span>{tx.orderCode}</span>
                        <ExternalLink className="h-3 w-3" />
                      </p>
                      <p className="text-[11px] text-slate-400">{tx.customerName}</p>
                    </div>
                  ) : (
                    <span className="italic text-slate-400">Không gắn đơn</span>
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-black text-emerald-600">
                  {formatMoneyVnd(toMoneyVnd(tx.amount))}
                </td>
                <td className="px-4 py-3 text-slate-600">{tx.gateway}</td>
                <td className="max-w-[260px] truncate px-4 py-3 text-[11px] text-slate-500">
                  {tx.memo}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-[11px] text-slate-400">
                  {tx.time}
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" />
                    Khớp tiền
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
