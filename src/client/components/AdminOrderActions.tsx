'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function AdminOrderActions({
  orderId,
  status,
  paymentStatus,
}: {
  orderId: string;
  status: string;
  paymentStatus: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function updateStatus(nextStatus: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        const d = await res.json();
        alert(d.error || 'Không thể cập nhật trạng thái');
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (status === 'CANCELLED' || status === 'COMPLETED' || status === 'EXPIRED') {
    return <span className="text-[11px] font-medium text-slate-400">Đã đóng</span>;
  }

  return (
    <div className="flex items-center gap-1.5">
      {status === 'CONFIRMED' && (
        <button
          disabled={loading}
          onClick={() => updateStatus('PROCESSING')}
          className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-indigo-700"
        >
          Đóng gói
        </button>
      )}
      {status === 'PROCESSING' && paymentStatus === 'PAID' && (
        <button
          disabled={loading}
          onClick={() => updateStatus('SHIPPING')}
          className="rounded-lg bg-sky-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-sky-700"
        >
          Giao GHN
        </button>
      )}
      {status === 'SHIPPING' && (
        <button
          disabled={loading}
          onClick={() => updateStatus('COMPLETED')}
          className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
        >
          Hoàn tất
        </button>
      )}
      <button
        disabled={loading}
        onClick={() => updateStatus('CANCELLED')}
        className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-100"
      >
        Hủy đơn
      </button>
    </div>
  );
}
