'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCartStore } from '@/client/stores/cart.store';
import { getProductVisual } from '@/shared/product-media';
import { formatMoneyVnd, toMoneyVnd } from '@/shared/types/money';
import { upsertLocalOrder } from '@/shared/local-orders';

const AVAILABLE_VOUCHERS = [
  { code: 'SHOPQR100K', label: 'Giảm 100.000 đ cho đơn từ 5.000.000 đ', discount: BigInt(100000) },
  { code: 'FREESHIP', label: 'Miễn phí vận chuyển GHN Express', discount: BigInt(0) },
  { code: 'APPLE500K', label: 'Ưu đãi Apple 500.000 đ cho đơn từ 20.000.000 đ', discount: BigInt(500000) },
  { code: 'NEWUSER50K', label: 'Chào bạn mới - Giảm 50.000 đ', discount: BigInt(50000) },
];

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);

  const [city, setCity] = useState('Đà Nẵng');
  const [district, setDistrict] = useState('Quận Hải Châu');
  const [ward, setWard] = useState('Phường Hải Châu');
  const [street, setStreet] = useState('123 Nguyễn Văn Linh');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'VIETQR' | 'WALLET'>('VIETQR');

  const [voucherOpen, setVoucherOpen] = useState(false);
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<(typeof AVAILABLE_VOUCHERS)[number] | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const walletBalance = BigInt(140000);
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce(
    (sum, i) => sum + toMoneyVnd(i.price) * BigInt(i.quantity),
    BigInt(0)
  );
  const discount = appliedVoucher ? appliedVoucher.discount : BigInt(0);
  const total = subtotal > discount ? subtotal - discount : BigInt(0);
  const canUseWallet = walletBalance >= total;

  function applyVoucherCode(code: string) {
    const found = AVAILABLE_VOUCHERS.find((v) => v.code.toUpperCase() === code.trim().toUpperCase());
    if (found) {
      setAppliedVoucher(found);
      setVoucherInput(found.code);
      setVoucherOpen(false);
    }
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);

    const now = new Date();
    const orderCode = `DH${now.getFullYear().toString().slice(-2)}${String(
      now.getMonth() + 1
    ).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const createdAt = `${String(now.getDate()).padStart(2, '0')}/${String(
      now.getMonth() + 1
    ).padStart(2, '0')}/${now.getFullYear()} ${String(now.getHours()).padStart(
      2,
      '0'
    )}:${String(now.getMinutes()).padStart(2, '0')}`;

    const fullAddress = `${street.trim()}, ${ward}, ${district}, ${city}`;

    upsertLocalOrder({
      code: orderCode,
      createdAt,
      statusLabel: paymentMethod === 'WALLET' ? 'Đang xử lý' : 'Chờ thanh toán',
      paymentLabel: paymentMethod === 'WALLET' ? 'Đã thanh toán' : 'Chưa thanh toán',
      paymentMethod,
      totalPrice: total.toString(),
      shippingAddress: fullAddress,
      note: note.trim() || undefined,
      paid: paymentMethod === 'WALLET',
      items: items.map((item) => ({
        productId: item.productId,
        name: item.name,
        variantTitle: item.variantTitle ?? undefined,
        quantity: item.quantity,
        unitPrice: item.price,
      })),
    });

    clearCart();

    if (paymentMethod === 'VIETQR') {
      router.push(`/payment/${orderCode}`);
    } else {
      router.push('/orders');
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <div className="rounded-[28px] border border-slate-200/80 bg-white p-10 shadow-sm">
          <h1 className="text-xl font-black text-slate-950">Chưa có sản phẩm để thanh toán</h1>
          <Link
            href="/shop"
            className="mt-5 inline-block rounded-full bg-violet-600 px-6 py-2.5 text-xs font-bold text-white"
          >
            Quay lại mua sắm →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 items-start gap-6 py-2 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-8">
        <section className="rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="text-base font-black text-slate-950">Địa chỉ giao hàng</h2>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 focus:border-violet-600 focus:outline-none"
            >
              <option>Đà Nẵng</option>
              <option>TP. Hồ Chí Minh</option>
              <option>Hà Nội</option>
            </select>

            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 focus:border-violet-600 focus:outline-none"
            >
              <option>Quận Hải Châu</option>
              <option>Quận Ngũ Hành Sơn</option>
              <option>Quận Thanh Khê</option>
            </select>

            <select
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 focus:border-violet-600 focus:outline-none"
            >
              <option>Phường Hải Châu</option>
              <option>Phường Mỹ An</option>
              <option>Phường Hòa Cường</option>
            </select>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Số nhà, tên đường cụ thể *
            </label>
            <input
              required
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              className="w-full rounded-2xl border border-violet-500 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-200"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-[10px] font-black text-orange-600">
                GHN
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-slate-900">
                    Giao Hàng Nhanh (GHN Express)
                  </span>
                  <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700">
                    Tự động tạo vận đơn
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">Dự kiến giao: 1 – 3 ngày làm việc</p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-600">
              Miễn phí vận chuyển
            </span>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Ghi chú cho Shipper
            </label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi giao..."
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none"
            />
          </div>
        </section>

        <section className="rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black text-slate-950">Phương thức thanh toán</h2>
            <span className="text-[11px] font-medium text-slate-400">Chọn 1 trong 2 kênh</span>
          </div>

          <div className="mt-4 space-y-3">
            <label
              className={`flex cursor-pointer items-center justify-between gap-4 rounded-2xl border-2 p-4 transition ${
                paymentMethod === 'VIETQR'
                  ? 'border-violet-600 bg-violet-50/40'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'VIETQR'}
                  onChange={() => setPaymentMethod('VIETQR')}
                  className="h-4 w-4 accent-violet-600"
                />
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-lg text-violet-700">
                  ▦
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-900">
                      Chuyển khoản VietQR (SePay / Casso)
                    </span>
                    <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700">
                      Phổ biến nhất
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Quét mã QR động qua ứng dụng mọi ngân hàng hoặc ví điện tử (MoMo, ZaloPay, Vietcombank, MBBank...)
                  </p>
                </div>
              </div>
              {paymentMethod === 'VIETQR' && (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-violet-600 text-[10px] font-black text-violet-600">
                  ✓
                </span>
              )}
            </label>

            <label
              className={`flex items-center justify-between gap-4 rounded-2xl border p-4 transition ${
                canUseWallet
                  ? paymentMethod === 'WALLET'
                    ? 'cursor-pointer border-violet-600 bg-violet-50/40'
                    : 'cursor-pointer border-slate-200 bg-white'
                  : 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-75'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <input
                  type="radio"
                  name="paymentMethod"
                  disabled={!canUseWallet}
                  checked={paymentMethod === 'WALLET'}
                  onChange={() => canUseWallet && setPaymentMethod('WALLET')}
                  className="h-4 w-4 accent-violet-600"
                />
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-lg text-slate-500">
                  👛
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-700">
                      Ví Shop nội bộ (Shop Wallet)
                    </span>
                    {!canUseWallet && (
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-600">
                        Số dư không đủ ({formatMoneyVnd(walletBalance)})
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Số dư ví hiện có {formatMoneyVnd(walletBalance)}, cần {formatMoneyVnd(total)} để thanh toán.
                  </p>
                </div>
              </div>
            </label>
          </div>
        </section>

        <section className="rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-sm font-black text-slate-950">
            <span>🏷</span>
            <span>Mã giảm giá / Voucher</span>
          </h2>

          <button
            type="button"
            onClick={() => setVoucherOpen((v) => !v)}
            className="mt-3 flex w-full items-center justify-between rounded-2xl border border-violet-200 bg-violet-50/40 px-4 py-3 text-xs font-bold text-violet-700 transition hover:bg-violet-50"
          >
            <span>
              🎟 {appliedVoucher ? `Đã chọn: ${appliedVoucher.code}` : `Chọn voucher · ${AVAILABLE_VOUCHERS.length} mã dùng được`}
            </span>
            <span>{voucherOpen ? '▴' : '▾'}</span>
          </button>

          {voucherOpen && (
            <div className="mt-2 space-y-2 rounded-2xl border border-slate-100 bg-slate-50 p-3">
              {AVAILABLE_VOUCHERS.map((v) => (
                <button
                  key={v.code}
                  type="button"
                  onClick={() => applyVoucherCode(v.code)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs transition hover:border-violet-500"
                >
                  <div>
                    <p className="font-extrabold text-violet-700">{v.code}</p>
                    <p className="text-[11px] text-slate-500">{v.label}</p>
                  </div>
                  <span className="font-bold text-violet-600">Chọn</span>
                </button>
              ))}
            </div>
          )}

          <div className="mt-3 flex gap-2">
            <input
              value={voucherInput}
              onChange={(e) => setVoucherInput(e.target.value)}
              placeholder="NHẬP MÃ ƯU ĐÃI..."
              className="flex-1 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs uppercase placeholder:text-slate-400 focus:border-violet-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => applyVoucherCode(voucherInput)}
              className="rounded-full bg-slate-400 px-6 py-2.5 text-xs font-bold text-white transition hover:bg-slate-900"
            >
              Áp dụng
            </button>
          </div>
        </section>
      </div>

      <aside className="rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-4">
        <h2 className="text-base font-black text-slate-950">Tóm tắt giỏ hàng ({totalItems})</h2>

        <div className="mt-4 space-y-3 border-b border-slate-100 pb-4">
          {items.map((item) => {
            const visual = getProductVisual(item.name);
            const unitPrice = toMoneyVnd(item.price);
            return (
              <div
                key={`${item.productId}-${item.variantId ?? 'std'}`}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-slate-50 p-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={visual.imageUrl} alt={item.name} className="h-full w-full object-contain" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-slate-900">{item.name}</p>
                    <p className="truncate text-[10px] font-bold text-violet-600">
                      {item.variantTitle ?? 'Tiêu chuẩn'}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {formatMoneyVnd(unitPrice)} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 whitespace-nowrap text-xs font-black text-slate-900">
                  {formatMoneyVnd(unitPrice * BigInt(item.quantity))}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span>Tạm tính</span>
            <span className="whitespace-nowrap font-bold text-slate-900">{formatMoneyVnd(subtotal)}</span>
          </div>
          {discount > BigInt(0) && (
            <div className="flex items-center justify-between text-emerald-600">
              <span>Giảm giá ({appliedVoucher?.code})</span>
              <span className="whitespace-nowrap font-bold">−{formatMoneyVnd(discount)}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-slate-500">
            <span>Phí giao hàng</span>
            <span className="font-bold text-slate-900">Miễn phí</span>
          </div>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-2">
          <span className="text-sm font-bold text-slate-950">Tổng thanh toán</span>
          <span className="whitespace-nowrap text-xl font-black text-slate-950">{formatMoneyVnd(total)}</span>
        </div>

        <div className="mt-4 rounded-2xl bg-slate-50 p-3.5 text-[11px] leading-relaxed text-slate-500">
          <p className="font-bold text-slate-800">🛡 Thanh toán tự động với VietQR</p>
          <p className="mt-1">
            Mã QR ngân hàng động sẽ được sinh tự động chính xác số tiền và nội dung chuyển khoản chuẩn SePay sau khi nhấn đặt hàng.
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition hover:brightness-105 disabled:opacity-60"
        >
          <span>{submitting ? 'Đang tạo mã VietQR...' : 'Đặt hàng & Tạo mã VietQR →'}</span>
        </button>
      </aside>
    </form>
  );
}
