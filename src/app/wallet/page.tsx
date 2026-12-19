'use client';

import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Copy,
  Plus,
  QrCode,
  RefreshCcw,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import {
  INITIAL_WALLET_TRANSACTIONS,
  type WalletTx,
  type WalletTxType,
} from '@/shared/local-storefront-data';
import { formatMoneyVnd, toMoneyVnd } from '@/shared/types/money';

const QUICK_AMOUNTS = ['50000', '100000', '200000', '500000', '1000000'];

function generateNapCode() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `NAP${num}`;
}

export default function WalletPage() {
  const [transactions, setTransactions] = useState<WalletTx[]>(INITIAL_WALLET_TRANSACTIONS);
  const [filter, setFilter] = useState<'ALL' | WalletTxType>('ALL');

  const [topupOpen, setTopupOpen] = useState(false);
  const [topupAmount, setTopupAmount] = useState('100000');
  const [napCode, setNapCode] = useState('NAP372698');
  const [copied, setCopied] = useState(false);

  // Tính toán số dư & tổng tiền hoàn toàn bằng BigInt để chống tràn số
  const stats = useMemo(() => {
    let totalTopup = BigInt(0);
    let totalPayment = BigInt(0);
    let totalRefund = BigInt(0);

    for (const tx of transactions) {
      if (tx.status !== 'COMPLETED') continue;
      const amt = toMoneyVnd(tx.amount);
      if (tx.type === 'TOPUP') totalTopup += amt;
      else if (tx.type === 'PAYMENT') totalPayment += amt;
      else if (tx.type === 'REFUND') totalRefund += amt;
    }

    const balance = totalTopup + totalRefund - totalPayment;
    return { balance, totalTopup, totalPayment, totalRefund };
  }, [transactions]);

  const filteredTx = useMemo(() => {
    if (filter === 'ALL') return transactions;
    return transactions.filter((t) => t.type === filter);
  }, [transactions, filter]);

  function openTopup() {
    setNapCode(generateNapCode());
    setCopied(false);
    setTopupOpen(true);
  }

  function handleCopyMemo() {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(napCode).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function simulateWebhookConfirm() {
    const amt = toMoneyVnd(topupAmount);
    if (amt <= BigInt(0)) return;
    const now = new Date();
    const timeStr = `${String(now.getDate()).padStart(2, '0')}/${String(
      now.getMonth() + 1
    ).padStart(2, '0')}/${now.getFullYear()} ${String(now.getHours()).padStart(
      2,
      '0'
    )}:${String(now.getMinutes()).padStart(2, '0')}`;

    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        type: 'TOPUP',
        title: `Nạp tiền Ví Shop qua VietQR — ${napCode}`,
        reference: napCode,
        amount: amt.toString(),
        time: timeStr,
        status: 'COMPLETED',
      },
      ...prev,
    ]);
    setTopupOpen(false);
  }

  return (
    <div className="min-h-screen bg-[#F7F7FB] px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Hero balance card matching Shop QR style */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#5B21B6] via-[#6D28D9] to-[#7C3AED] p-6 text-white shadow-lg sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-violet-200">
                <Wallet className="h-4 w-4" />
                <span>Ví điện tử Shop QR • Khách hàng thân thiết</span>
              </p>
              <p className="mt-3 whitespace-nowrap text-4xl font-black tracking-tight sm:text-5xl">
                {formatMoneyVnd(stats.balance)}
              </p>
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-violet-100">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                <span>Hoàn tiền 100% tự động khi đơn hàng hủy • Thanh toán 1-chạm tức thì</span>
              </p>
            </div>

            <button
              type="button"
              onClick={openTopup}
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-xs font-black text-violet-700 shadow-md transition hover:bg-violet-50"
            >
              <QrCode className="h-4 w-4" />
              <span>Nạp tiền VietQR</span>
            </button>
          </div>
        </section>

        {/* 3 Summary KPI cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-400">
              <ArrowDownLeft className="h-3.5 w-3.5 text-emerald-600" />
              <span>Tổng đã nạp</span>
            </p>
            <p className="mt-2 whitespace-nowrap text-2xl font-black text-emerald-600">
              {formatMoneyVnd(stats.totalTopup)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-400">
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-600" />
              <span>Đã thanh toán</span>
            </p>
            <p className="mt-2 whitespace-nowrap text-2xl font-black text-slate-900">
              {formatMoneyVnd(stats.totalPayment)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-400">
              <RefreshCcw className="h-3.5 w-3.5 text-violet-600" />
              <span>Đã hoàn tiền</span>
            </p>
            <p className="mt-2 whitespace-nowrap text-2xl font-black text-violet-700">
              {formatMoneyVnd(stats.totalRefund)}
            </p>
          </div>
        </section>

        {/* Transaction ledger */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <h2 className="text-base font-black text-slate-950">Lịch sử biến động số dư</h2>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['ALL', 'Tất cả'],
                  ['TOPUP', 'Nạp tiền'],
                  ['PAYMENT', 'Thanh toán'],
                  ['REFUND', 'Hoàn tiền'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    filter === key
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredTx.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">
                Chưa có giao dịch nào trong nhóm này.
              </p>
            ) : (
              filteredTx.map((tx) => {
                const isCredit = tx.type === 'TOPUP' || tx.type === 'REFUND';
                return (
                  <div
                    key={tx.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-4"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          tx.type === 'TOPUP'
                            ? 'bg-emerald-50 text-emerald-600'
                            : tx.type === 'REFUND'
                            ? 'bg-violet-50 text-violet-600'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {tx.type === 'TOPUP' ? (
                          <ArrowDownLeft className="h-4 w-4" />
                        ) : tx.type === 'REFUND' ? (
                          <RefreshCcw className="h-4 w-4" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-slate-900 sm:text-sm">{tx.title}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                            {tx.type}
                          </span>
                          <span>{tx.time}</span>
                        </div>
                      </div>
                    </div>

                    <p
                      className={`whitespace-nowrap text-sm font-black ${
                        isCredit ? 'text-emerald-600' : 'text-slate-900'
                      }`}
                    >
                      {isCredit ? '+' : '-'}
                      {formatMoneyVnd(toMoneyVnd(tx.amount))}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Top-up VietQR Modal */}
      {topupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                  <Plus className="h-4 w-4" />
                </span>
                <h2 className="text-base font-black text-slate-950">Nạp tiền vào Ví Shop</h2>
              </div>
              <button
                type="button"
                onClick={() => setTopupOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              <label className="text-[11px] font-bold uppercase text-slate-500">
                Chọn nhanh mệnh giá
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {QUICK_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTopupAmount(amt)}
                    className={`rounded-xl border px-2.5 py-2 text-xs font-bold transition ${
                      topupAmount === amt
                        ? 'border-violet-600 bg-violet-50 text-violet-700'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {formatMoneyVnd(toMoneyVnd(amt))}
                  </button>
                ))}
              </div>

              <label className="mt-4 block text-[11px] font-bold uppercase text-slate-500">
                Hoặc nhập số tiền (VNĐ)
              </label>
              <input
                value={topupAmount}
                onChange={(e) => setTopupAmount(e.target.value.replace(/\D/g, ''))}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-violet-600 focus:outline-none"
              />
            </div>

            {/* VietQR info box */}
            <div className="mt-4 rounded-2xl border border-violet-100 bg-violet-50/60 p-4 text-center">
              <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-2xl border border-violet-200 bg-white shadow-sm">
                <QrCode className="h-20 w-20 text-slate-900" />
              </div>
              <p className="mt-2 text-[11px] text-slate-600">
                Nội dung chuyển khoản bắt buộc (tự động cộng số dư):
              </p>
              <div className="mt-1.5 inline-flex items-center gap-2 rounded-xl bg-white px-3 py-1.5 shadow-sm">
                <span className="font-mono text-sm font-black text-violet-700">{napCode}</span>
                <button
                  type="button"
                  onClick={handleCopyMemo}
                  className="text-slate-400 hover:text-violet-700"
                  title="Sao chép mã"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setTopupOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={simulateWebhookConfirm}
                className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-violet-700"
              >
                Xác nhận đã chuyển (Demo)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
