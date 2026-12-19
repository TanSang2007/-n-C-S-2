'use client';

import { useMemo, useState } from 'react';
import { Plus, Search, Tag, Trash2, X } from 'lucide-react';
import { INITIAL_ADMIN_COUPONS, type AdminCoupon } from '@/shared/local-admin-extra-data';
import { formatMoneyVnd, toMoneyVnd } from '@/shared/types/money';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<AdminCoupon[]>(INITIAL_ADMIN_COUPONS);
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'PERCENT' | 'FIXED'>('FIXED');
  const [value, setValue] = useState('50000');
  const [minOrder, setMinOrder] = useState('500000');
  const [limit, setLimit] = useState('50');
  const [expiresAt, setExpiresAt] = useState('31/12/2026');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return coupons.filter(
      (c) => !q || c.code.toLowerCase().includes(q) || c.title.toLowerCase().includes(q)
    );
  }, [coupons, query]);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;
    setCoupons((prev) => [
      {
        id: `cp-${Date.now()}`,
        code: code.trim().toUpperCase(),
        title: title.trim(),
        type,
        value: value.replace(/\D/g, '') || '0',
        minOrder: minOrder.replace(/\D/g, '') || '0',
        maxDiscount: null,
        used: 0,
        limit: Number(limit) || 1,
        expiresAt: expiresAt || '31/12/2026',
        active: true,
      },
      ...prev,
    ]);
    setCode('');
    setTitle('');
    setModalOpen(false);
  }

  function toggleActive(id: string) {
    setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
  }

  function removeCoupon(id: string) {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  }

  const activeCount = coupons.filter((c) => c.active).length;
  const totalUsed = coupons.reduce((sum, c) => sum + c.used, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] text-slate-400">Admin / Tài chính &amp; Ưu đãi / Mã giảm giá</p>
          <h1 className="mt-1 flex items-center gap-2 text-2xl font-black tracking-tight text-slate-950">
            <Tag className="h-6 w-6 text-blue-600" />
            <span>Quản lý Mã giảm giá (Coupon)</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Tạo mã giảm giá</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-slate-400">Tổng số mã</p>
          <p className="mt-1 text-2xl font-black text-slate-950">{coupons.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-slate-400">Đang kích hoạt</p>
          <p className="mt-1 text-2xl font-black text-emerald-600">{activeCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-slate-400">Tổng lượt đã dùng</p>
          <p className="mt-1 text-2xl font-black text-blue-600">{totalUsed}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo mã coupon hoặc chương trình..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <table className="w-full min-w-[820px] text-left text-xs">
          <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Mã / Chương trình</th>
              <th className="px-4 py-3">Mức giảm</th>
              <th className="px-4 py-3">Đơn tối thiểu</th>
              <th className="px-4 py-3">Lượt dùng</th>
              <th className="px-4 py-3">Hạn sử dụng</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((c) => {
              const pct = Math.min(100, Math.round((c.used / Math.max(1, c.limit)) * 100));
              return (
                <tr key={c.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <p className="font-mono font-black text-blue-600">{c.code}</p>
                    <p className="text-[11px] text-slate-500">{c.title}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-bold text-slate-900">
                    {c.type === 'PERCENT' ? `${c.value}%` : formatMoneyVnd(toMoneyVnd(c.value))}
                    {c.maxDiscount && (
                      <span className="block text-[10px] font-normal text-slate-400">
                        Tối đa {formatMoneyVnd(toMoneyVnd(c.maxDiscount))}
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {formatMoneyVnd(toMoneyVnd(c.minOrder))}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-700">
                      {c.used} / {c.limit}
                    </p>
                    <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-blue-500" style={{ width: `${pct}%` }} />
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-500">{c.expiresAt}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(c.id)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        c.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {c.active ? 'Đang chạy' : 'Tạm dừng'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => removeCoupon(c.id)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                      title="Xóa mã"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <form onSubmit={handleCreate} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-slate-950">Tạo mã giảm giá mới</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-600">Mã coupon *</label>
                <input
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="VD: TET2027"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 uppercase"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-600">Tên chương trình *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Giảm 50K mừng năm mới"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">Loại giảm</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as 'PERCENT' | 'FIXED')}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  >
                    <option value="FIXED">Số tiền cố định (₫)</option>
                    <option value="PERCENT">Phần trăm (%)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">Giá trị giảm</label>
                  <input
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">Đơn tối thiểu</label>
                  <input
                    value={minOrder}
                    onChange={(e) => setMinOrder(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">Giới hạn lượt</label>
                  <input
                    type="number"
                    value={limit}
                    onChange={(e) => setLimit(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">Hết hạn</label>
                  <input
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"
              >
                Lưu mã giảm giá
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
