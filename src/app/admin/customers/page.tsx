'use client';

import { useMemo, useState } from 'react';
import { Lock, Search, Shield, ShieldAlert, Unlock, Users } from 'lucide-react';
import { INITIAL_ADMIN_USERS, type AdminUser } from '@/shared/local-admin-data';
import { formatMoneyVnd, toMoneyVnd } from '@/shared/types/money';

export default function AdminCustomersPage() {
  const [users, setUsers] = useState<AdminUser[]>(INITIAL_ADMIN_USERS);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const matchQ =
        !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchR = roleFilter === 'ALL' || u.role === roleFilter;
      return matchQ && matchR;
    });
  }, [users, query, roleFilter]);

  function toggleBlock(id: string) {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, blocked: !u.blocked } : u)));
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] text-slate-400">Admin / Người dùng &amp; Phân quyền</p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-black tracking-tight text-slate-950">
          <Users className="h-6 w-6 text-violet-600" />
          <span>Quản lý Người dùng &amp; Phân quyền Hệ thống</span>
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Phân quyền vai trò (Admin / Staff / Customer), kiểm soát trạng thái khóa và xác thực tài khoản
        </p>
      </div>

      {/* 4 KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div>
            <p className="text-[10px] font-bold uppercase text-slate-400">Tổng số tài khoản</p>
            <p className="mt-1 text-2xl font-black text-slate-950">31</p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <Users className="h-5 w-5" />
          </span>
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div>
            <p className="text-[10px] font-bold uppercase text-slate-400">Khách hàng (Customer)</p>
            <p className="mt-1 text-2xl font-black text-indigo-600">29</p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Shield className="h-5 w-5" />
          </span>
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div>
            <p className="text-[10px] font-bold uppercase text-slate-400">Admin &amp; Nhân viên</p>
            <p className="mt-1 text-2xl font-black text-violet-600">2</p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Shield className="h-5 w-5" />
          </span>
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div>
            <p className="text-[10px] font-bold uppercase text-slate-400">Tài khoản bị khóa</p>
            <p className="mt-1 text-2xl font-black text-rose-600">
              {users.filter((u) => u.blocked).length}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-5 w-5" />
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tên, email, SĐT, địa chỉ..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs focus:border-violet-500 focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
        >
          <option value="ALL">Tất cả vai trò</option>
          <option value="CUSTOMER">Khách hàng</option>
          <option value="STAFF">Staff</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <table className="w-full min-w-[900px] text-left text-xs">
          <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Người dùng</th>
              <th className="px-4 py-3">Liên hệ</th>
              <th className="px-4 py-3">Vai trò</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Xác thực OTP</th>
              <th className="px-4 py-3">Đơn hàng</th>
              <th className="px-4 py-3">Tổng chi tiêu</th>
              <th className="px-4 py-3">Ngày tạo</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-black text-indigo-600">
                      {u.name.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="font-bold text-slate-900">{u.name}</p>
                      <p className="text-[11px] text-slate-400">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-[11px] text-slate-500">
                  {u.phone ?? <span className="italic text-slate-400">Chưa có SĐT</span>}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      u.role === 'STAFF'
                        ? 'bg-blue-50 text-blue-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {u.role === 'STAFF' ? 'Staff' : u.role === 'ADMIN' ? 'Admin' : 'Khách hàng'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      u.blocked ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {u.blocked ? 'Đã khóa' : 'Hoạt động'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                    {u.otpVerified ? 'Đã xác minh' : 'Chưa xác minh'}
                  </span>
                </td>
                <td className="px-4 py-3 font-semibold text-slate-700">{u.ordersCount} đơn</td>
                <td className="whitespace-nowrap px-4 py-3 font-black text-blue-600">
                  {formatMoneyVnd(toMoneyVnd(u.totalSpent))}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-[11px] text-slate-400">
                  {u.createdAt}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleBlock(u.id)}
                      title={u.blocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                      className={`flex h-7 w-7 items-center justify-center rounded-lg border ${
                        u.blocked
                          ? 'border-rose-200 bg-rose-50 text-rose-600'
                          : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      {u.blocked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      className="rounded-lg bg-violet-50 px-2.5 py-1 text-[11px] font-bold text-violet-700 hover:bg-violet-100"
                    >
                      Chi tiết &gt;
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
