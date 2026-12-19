'use client';

import { useMemo, useState } from 'react';
import { Check, Mail, MapPin, Phone, Search, User } from 'lucide-react';
import {
  INITIAL_ADMIN_ORDERS,
  type AdminOrder,
  type AdminOrderStatus,
} from '@/shared/local-admin-data';
import { formatMoneyVnd, toMoneyVnd } from '@/shared/types/money';

const STATUS_BADGE: Record<AdminOrderStatus, { label: string; cls: string }> = {
  PENDING: { label: 'Chờ thanh toán', cls: 'bg-amber-50 text-amber-700' },
  CONFIRMED: { label: 'Đã xác nhận', cls: 'bg-blue-50 text-blue-700' },
  SHIPPING: { label: 'Đang giao', cls: 'bg-indigo-50 text-indigo-700' },
  COMPLETED: { label: 'Hoàn tất', cls: 'bg-emerald-50 text-emerald-700' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-rose-50 text-rose-600' },
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>(INITIAL_ADMIN_ORDERS);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      const matchQuery =
        !q ||
        o.code.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'ALL' || o.status === statusFilter;
      const matchPayment = paymentFilter === 'ALL' || o.paymentStatus === paymentFilter;
      return matchQuery && matchStatus && matchPayment;
    });
  }, [orders, query, statusFilter, paymentFilter]);

  function transitionStatus(code: string, next: AdminOrderStatus) {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.code !== code) return o;
        // Ràng buộc Order FSM cơ bản
        if (o.status === 'CANCELLED' && next !== 'CANCELLED') return o;
        const paid = o.paymentStatus === 'PAID';
        if ((next === 'SHIPPING' || next === 'COMPLETED') && !paid) {
          alert('Chỉ có thể giao hoặc hoàn tất đơn hàng đã thanh toán.');
          return o;
        }
        return {
          ...o,
          status: next,
          paymentStatus: next === 'CANCELLED' && paid ? 'REFUNDED' : o.paymentStatus,
        };
      })
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] text-slate-400">Admin / Đơn hàng</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-950">
            Quản lý đơn hàng
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm theo mã đơn, tên, SĐT..."
              className="rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="ALL">Tất cả tiến độ</option>
            <option value="PENDING">Chờ thanh toán</option>
            <option value="CONFIRMED">Đã xác nhận</option>
            <option value="SHIPPING">Đang giao</option>
            <option value="COMPLETED">Hoàn tất</option>
            <option value="CANCELLED">Đã hủy</option>
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="ALL">Tất cả thanh toán</option>
            <option value="UNPAID">Chưa thanh toán</option>
            <option value="PAID">Đã thanh toán</option>
            <option value="REFUNDED">Đã hoàn tiền</option>
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>{filtered.length} đơn hàng trên trang này</span>
        <span className="font-semibold text-blue-600">Trang tiếp →</span>
      </div>

      <div className="space-y-4">
        {filtered.map((order) => {
          const badge = STATUS_BADGE[order.status];
          const amount = toMoneyVnd(order.amount);

          return (
            <div
              key={order.code}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-black text-slate-950">{order.code}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badge.cls}`}>
                      {badge.label}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        order.paymentStatus === 'PAID'
                          ? 'bg-emerald-50 text-emerald-700'
                          : order.paymentStatus === 'REFUNDED'
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-orange-50 text-orange-600'
                      }`}
                    >
                      {order.paymentStatus === 'PAID'
                        ? 'Đã thanh toán'
                        : order.paymentStatus === 'REFUNDED'
                        ? 'Đã hoàn tiền'
                        : 'Chưa thanh toán'}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">Ngày đặt: {order.createdAt}</p>
                </div>

                <div className="text-right">
                  <p className="whitespace-nowrap text-lg font-black text-blue-600">
                    {formatMoneyVnd(amount)}
                  </p>
                  <p className="text-[11px] text-slate-400">{order.quantity} món hàng</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 text-xs md:grid-cols-2">
                <div className="space-y-1.5">
                  <p className="font-bold text-slate-900">Thông tin người nhận:</p>
                  <p className="flex items-center gap-2 text-slate-600">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    <span>{order.customerName}</span>
                    <Phone className="ml-2 h-3.5 w-3.5 text-slate-400" />
                    <span>{order.phone}</span>
                  </p>
                  <p className="flex items-center gap-2 text-slate-600">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    <span>{order.email}</span>
                  </p>
                  <p className="flex items-center gap-2 text-slate-600">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{order.address}</span>
                  </p>
                </div>

                <div>
                  <p className="font-bold text-slate-900">Chi tiết sản phẩm:</p>
                  <div className="mt-2 flex items-center justify-between text-slate-700">
                    <span>
                      {order.itemName} × {order.quantity}
                    </span>
                    <span className="whitespace-nowrap font-bold">{formatMoneyVnd(amount)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-500">Chuyển tiến độ:</span>
                  <button
                    type="button"
                    onClick={() => transitionStatus(order.code, 'CONFIRMED')}
                    className="rounded-lg bg-blue-50 px-3 py-1 font-bold text-blue-700 hover:bg-blue-100"
                  >
                    Xác nhận
                  </button>
                  <button
                    type="button"
                    onClick={() => transitionStatus(order.code, 'SHIPPING')}
                    className="rounded-lg bg-indigo-50 px-3 py-1 font-bold text-indigo-700 hover:bg-indigo-100"
                  >
                    Đang giao
                  </button>
                  <button
                    type="button"
                    onClick={() => transitionStatus(order.code, 'COMPLETED')}
                    className="rounded-lg bg-emerald-50 px-3 py-1 font-bold text-emerald-700 hover:bg-emerald-100"
                  >
                    Hoàn tất
                  </button>
                  <button
                    type="button"
                    onClick={() => transitionStatus(order.code, 'CANCELLED')}
                    className="rounded-lg bg-rose-50 px-3 py-1 font-bold text-rose-600 hover:bg-rose-100"
                  >
                    Hủy đơn
                  </button>
                </div>

                {order.paymentStatus === 'PAID' && (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-600">
                    <Check className="h-3.5 w-3.5" />
                    <span>Đã thanh toán đầy đủ</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
