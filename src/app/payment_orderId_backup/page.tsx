'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { formatMoneyVnd } from '@/shared/types/money';

export default function PaymentQrPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<{
    id: string;
    orderCode: string;
    totalAmount: string;
    paymentStatus: string;
    expiresAt: string;
    paymentRequest?: { qrUrl: string; code: string };
  } | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(900);
  const [simulating, setSimulating] = useState(false);
  const [copied, setCopied] = useState('');

  const fetchOrder = useCallback(async () => {
    const res = await fetch(`/api/orders/${orderId}`);
    if (res.ok) {
      const data = await res.json();
      setOrder(data);
      if (data.paymentStatus === 'PAID') {
        router.push('/orders');
      }
      const diff = Math.max(
        0,
        Math.floor((new Date(data.expiresAt).getTime() - Date.now()) / 1000)
      );
      setSecondsLeft(diff);
    }
  }, [orderId, router]);

  useEffect(() => {
    fetchOrder();
    const poll = setInterval(fetchOrder, 3000);
    return () => clearInterval(poll);
  }, [fetchOrder]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  async function handleSimulateSePay() {
    if (!order) return;
    setSimulating(true);
    try {
      await fetch('/api/webhooks/sepay/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderCode: order.orderCode,
          amount: order.totalAmount,
        }),
      });
      await fetchOrder();
    } finally {
      setSimulating(false);
    }
  }

  function copyText(label: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(''), 2000);
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-12 text-center">
        <p className="animate-pulse text-sm font-semibold text-slate-500">Đang khởi tạo mã VietQR...</p>
      </div>
    );
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="mx-auto max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
      <div className="bg-slate-900 px-6 py-5 text-center text-white">
        <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-[11px] font-bold text-indigo-300">
          CỔNG THANH TOÁN TỰ ĐỘNG SEPAY / VIETQR
        </span>
        <h1 className="mt-2 text-xl font-black">Quét mã QR bằng Ứng dụng Ngân hàng</h1>
        <p className="mt-1 text-xs text-slate-400">Hỗ trợ toàn bộ ngân hàng NAPAS 24/7 & Ví điện tử</p>
      </div>

      <div className="p-6 sm:p-8">
        {order.paymentRequest?.qrUrl && (
          <div className="mx-auto mb-6 flex w-fit flex-col items-center rounded-3xl border-2 border-indigo-100 bg-indigo-50/30 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={order.paymentRequest.qrUrl}
              alt="Mã thanh toán VietQR"
              className="h-60 w-60 rounded-2xl bg-white p-2 shadow-sm"
            />
            <span className="mt-2 text-[11px] font-bold text-indigo-600">
              Mã tự động điền số tiền & nội dung
            </span>
          </div>
        )}

        <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Số tiền thanh toán:</span>
            <span className="text-base font-black text-indigo-600">
              {formatMoneyVnd(order.totalAmount)}
            </span>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 pt-2.5">
            <span className="text-slate-500">Nội dung chuyển khoản (Bắt buộc):</span>
            <button
              onClick={() => copyText('code', order.orderCode)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 font-extrabold text-slate-900 shadow-sm hover:bg-indigo-50"
            >
              <span>{order.orderCode}</span>
              <span className="text-[10px] text-indigo-600">
                {copied === 'code' ? '✓ Đã chép' : 'Sao chép'}
              </span>
            </button>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between rounded-2xl bg-amber-50/80 px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold text-amber-800">Thời gian giữ kho còn lại</p>
            <p className="animate-pulse text-xs font-bold text-indigo-600">
              ⟳ Đang lắng nghe Webhook SePay...
            </p>
          </div>
          <p className="font-mono text-2xl font-black text-amber-900">
            {mins}:{secs}
          </p>
        </div>

        {/* Nút mô phỏng Webhook SePay để test đồ án ngay trên localhost */}
        <div className="mt-6 border-t border-slate-100 pt-5 text-center">
          <p className="mb-2 text-[11px] text-slate-400">
            Chế độ kiểm thử đồ án (Sandbox Localhost):
          </p>
          <button
            onClick={handleSimulateSePay}
            disabled={simulating}
            className="w-full rounded-2xl bg-emerald-600 py-3 text-xs font-extrabold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {simulating
              ? 'Đang gửi gói tin Webhook SePay...'
              : '⚡ Mô phỏng Ngân hàng báo Có (Khớp đơn ngay)'}
          </button>
        </div>
      </div>
    </div>
  );
}
