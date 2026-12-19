'use client';

import { useState } from 'react';
import { RefreshCw } from 'lucide-react';

const LATENCY_ROWS = [
  { route: 'quaint::connector::metrics', count: 631, avg: '0.3 ms', p95: '5 ms', err: '0.0%' },
  { route: 'POST /api/shipping/fee', count: 2, avg: '283.7 ms', p95: '500 ms', err: '0.0%' },
  {
    route: 'POST /api/assistant/conversations/[id]/messages',
    count: 2,
    avg: '36.8 ms',
    p95: '50 ms',
    err: '0.0%',
  },
  { route: 'POST /api/orders', count: 1, avg: '778.3 ms', p95: '1000 ms', err: '0.0%' },
  {
    route: 'GET /api/assistant/conversations/[id]/messages',
    count: 1,
    avg: '6.2 ms',
    p95: '10 ms',
    err: '0.0%',
  },
];

export default function AdminOperationsPage() {
  const [refreshedAt, setRefreshedAt] = useState('16:00:00 29/11/2026');

  function handleRefresh() {
    const now = new Date();
    setRefreshedAt(
      `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(
        2,
        '0'
      )}:${String(now.getSeconds()).padStart(2, '0')} ${String(now.getDate()).padStart(
        2,
        '0'
      )}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-950">
            Vận hành hệ thống
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Theo dõi độ trễ, công việc nền và các mục cần xử lý.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Làm mới</span>
        </button>
      </div>

      {/* 6 metric cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ['Đơn quá hạn đang chờ', '16'],
          ['Chậm nhả hàng sau grace', '5040493 giây'],
          ['Thông báo đang xử lý', '0'],
          ['Thông báo thất bại', '0'],
          ['Báo cáo đang chờ', '0'],
          ['Báo cáo thất bại', '0'],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-black text-slate-950">{value}</p>
          </div>
        ))}
      </div>

      {/* Banner cảnh báo */}
      <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 text-xs text-amber-900">
        <p className="font-bold">Cần kiểm tra</p>
        <ul className="mt-1.5 space-y-1 text-[11px] text-amber-800">
          <li>Đơn hết hạn đang chờ lâu hơn ngưỡng vận hành.</li>
          <li>Có truy vấn đang chờ kết nối database.</li>
        </ul>
      </div>

      {/* Bảng độ trễ API p95 */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold text-slate-950">Độ trễ và tỷ lệ lỗi</h2>
        <p className="mt-1 text-[11px] text-slate-400">
          Số liệu của instance hiện tại. Cửa sổ theo giờ từ {refreshedAt}. p95 hiển thị cận trên của khoảng đo.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="border-b border-slate-100 text-[11px] font-bold text-slate-500">
              <tr>
                <th className="py-2.5 pr-4">Luồng</th>
                <th className="py-2.5 pr-4">Lượt đo</th>
                <th className="py-2.5 pr-4">Trung bình</th>
                <th className="py-2.5 pr-4">p95 ≤</th>
                <th className="py-2.5 text-right">Lỗi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {LATENCY_ROWS.map((row) => (
                <tr key={row.route}>
                  <td className="py-3 pr-4 font-mono text-[11px] text-slate-800">{row.route}</td>
                  <td className="py-3 pr-4 text-slate-600">{row.count}</td>
                  <td className="py-3 pr-4 text-slate-600">{row.avg}</td>
                  <td className="py-3 pr-4 font-semibold text-slate-800">{row.p95}</td>
                  <td className="py-3 text-right text-slate-600">{row.err}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-[11px] text-slate-400">
          Kết nối PostgreSQL của database: 5, đang chạy 1, chờ 4. Giới hạn toàn server: 100.
        </p>
      </div>
    </div>
  );
}
