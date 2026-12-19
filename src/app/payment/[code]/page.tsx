'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { formatMoneyVnd, toMoneyVnd } from '@/shared/types/money';
import {
  findLocalOrder,
  loadLocalOrders,
  saveLocalOrders,
  type LocalOrderRecord,
} from '@/shared/local-orders';

const BANK_ID = process.env.NEXT_PUBLIC_VIETQR_BANK_ID || 'MB';
const ACCOUNT_NO = process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NO || '0123456789';
const ACCOUNT_NAME = process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NAME || 'SHOP QR PAYMENT';

export default function PaymentQrPage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const orderCode = String(params?.code || '');

  const [order, setOrder] = useState<LocalOrderRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [remainingSec, setRemainingSec] = useState(15 * 60);
  const [confirming, setConfirming] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    setOrder(findLocalOrder(orderCode));
    setLoaded(true);
  }, [orderCode]);

  useEffect(() => {
    const timer = setInterval(() => {
      setRemainingSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  function copyText(key: string, value: string) {
    navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  }

  async function handleConfirmPaid() {
    if (!order || confirming) return;
    setConfirming(true);
    setStatusMessage(null);

    try {
      // Thử gọi API SePay Sandbox nếu bạn đã cấu hình route tương ứng
      const res = await fetch('/api/payment/sepay/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderCode: order.code,
          amount: Number(toMoneyVnd(order.totalPrice)),
        }),
      });

      if (res.ok) {
        setStatusMessage('Đã xác nhận thanh toán qua SePay Webhook.');
      }
    } catch {
      // Bỏ qua lỗi mạng nếu chạy ở chế độ giao diện local
    }

    const all = loadLocalOrders().map((o) =>
      o.code === order.code
        ? { ...o, statusLabel: 'Đang xử lý', paymentLabel: 'Đã thanh toán', paid: true }
        : o
    );
    saveLocalOrders(all);
    router.push('/orders');
  }

  if (!loaded) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center text-sm text-slate-500">
        Đang tạo mã VietQR...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <div className="rounded-[28px] border border-slate-200/80 bg-white p-10 shadow-sm">
          <h1 className="text-xl font-black text-slate-950">Không tìm thấy đơn hàng {orderCode}</h1>
          <Link
            href="/orders"
            className="mt-5 inline-block rounded-full bg-violet-600 px-6 py-2.5 text-xs font-bold text-white"
          >
            Xem đơn hàng của tôi →
          </Link>
        </div>
      </div>
    );
  }

  const amountBigInt = toMoneyVnd(order.totalPrice);
  const amountNumber = amountBigInt.toString();
  // Khớp chính xác định dạng nội dung chuyển khoản trong route.ts SePay:
  // content: `THANH TOAN DON HANG ${orderCode}`
  const transferContent = `THANH TOAN DON HANG ${order.code}`;

  const qrUrl = `https://img.vietqr.io/image/${encodeURIComponent(
    BANK_ID
  )}-${encodeURIComponent(
    ACCOUNT_NO
  )}-compact2.png?amount=${amountNumber}&addInfo=${encodeURIComponent(
    transferContent
  )}&accountName=${encodeURIComponent(ACCOUNT_NAME)}`;

  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const ss = String(remainingSec % 60).padStart(2, '0');

  return (
    <div className="mx-auto max-w-4xl py-4">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-950">
            Thanh toán chuyển khoản VietQR
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Mở ứng dụng ngân hàng bất kỳ và quét mã QR bên dưới để thanh toán đơn{' '}
            <span className="font-bold text-slate-900">{order.code}</span>
          </p>
        </div>
        <span className="rounded-full bg-amber-50 px-4 py-1.5 text-xs font-bold text-amber-700">
          ⏱ Hết hạn sau {mm}:{ss}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="flex flex-col items-center justify-center rounded-[28px] border border-slate-200/80 bg-white p-6 text-center shadow-sm md:col-span-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrUrl}
            alt={`Mã VietQR đơn ${order.code}`}
            className="h-auto w-full max-w-[280px] rounded-2xl border border-slate-100 bg-white p-2"
          />
          <p className="mt-3 text-xs font-bold text-slate-700">
            Hỗ trợ tất cả ngân hàng &amp; ví MoMo, ZaloPay
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Mã QR đã tự động điền đúng số tiền và nội dung chuyển khoản chuẩn SePay
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-sm md:col-span-7">
          <div className="space-y-4">
            <h2 className="text-base font-black text-slate-950">Thông tin chuyển khoản</h2>

            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-slate-50/60 px-4 text-xs">
              <div className="flex items-center justify-between py-3">
                <span className="text-slate-500">Ngân hàng</span>
                <span className="font-extrabold text-slate-900">{BANK_ID}</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-slate-500">Chủ tài khoản</span>
                <span className="font-extrabold text-slate-900">{ACCOUNT_NAME}</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-slate-500">Số tài khoản</span>
                <div className="flex items-center gap-2">
                  <span className="font-black text-slate-950">{ACCOUNT_NO}</span>
                  <button
                    type="button"
                    onClick={() => copyText('acc', ACCOUNT_NO)}
                    className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-violet-600 shadow-sm hover:bg-violet-50"
                  >
                    {copiedKey === 'acc' ? 'Đã chép' : 'Sao chép'}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-slate-500">Số tiền</span>
                <div className="flex items-center gap-2">
                  <span className="whitespace-nowrap text-sm font-black text-violet-600">
                    {formatMoneyVnd(amountBigInt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText('amt', amountNumber)}
                    className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-violet-600 shadow-sm hover:bg-violet-50"
                  >
                    {copiedKey === 'amt' ? 'Đã chép' : 'Sao chép'}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 py-3">
                <span className="shrink-0 text-slate-500">Nội dung CK</span>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <span className="rounded bg-violet-100 px-2 py-0.5 font-black text-violet-700">
                    {transferContent}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText('memo', transferContent)}
                    className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-violet-600 shadow-sm hover:bg-violet-50"
                  >
                    {copiedKey === 'memo' ? 'Đã chép' : 'Sao chép'}
                  </button>
                </div>
              </div>
            </div>

            {statusMessage && (
              <div className="rounded-2xl bg-emerald-50 p-3 text-xs font-bold text-emerald-700">
                {statusMessage}
              </div>
            )}

            <div className="rounded-2xl bg-violet-50/60 p-3.5 text-[11px] leading-relaxed text-violet-900">
              Lưu ý: Giữ nguyên chính xác nội dung chuyển khoản <strong>{transferContent}</strong> để hệ thống SePay tự động đối soát đơn hàng.
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={confirming}
              onClick={handleConfirmPaid}
              className="flex-1 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-violet-500/25 transition hover:brightness-105 disabled:opacity-60"
            >
              {confirming ? 'Đang xác nhận...' : '✓ Tôi đã chuyển khoản'}
            </button>
            <Link
              href="/orders"
              className="rounded-full border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              Xem đơn hàng
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
