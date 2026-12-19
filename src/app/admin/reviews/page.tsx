'use client';

import { useMemo, useState } from 'react';
import { Check, EyeOff, Star } from 'lucide-react';
import { INITIAL_ADMIN_REVIEWS, type AdminReview } from '@/shared/local-admin-extra-data';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>(INITIAL_ADMIN_REVIEWS);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [ratingFilter, setRatingFilter] = useState('ALL');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    return reviews.filter((r) => {
      const matchS = statusFilter === 'ALL' || r.status === statusFilter;
      const matchR = ratingFilter === 'ALL' || String(r.rating) === ratingFilter;
      return matchS && matchR;
    });
  }, [reviews, statusFilter, ratingFilter]);

  function updateStatus(id: string, status: AdminReview['status']) {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  }

  function submitReply(id: string) {
    const text = (replyDrafts[id] ?? '').trim();
    if (!text) return;
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, reply: text, status: 'APPROVED' } : r)));
    setReplyDrafts((prev) => ({ ...prev, [id]: '' }));
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] text-slate-400">Admin / Khách hàng &amp; CSKH / Đánh giá sản phẩm</p>
          <h1 className="mt-1 flex items-center gap-2 text-2xl font-black tracking-tight text-slate-950">
            <Star className="h-6 w-6 text-amber-500" />
            <span>Quản lý Đánh giá Sản phẩm</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="ALL">Tất cả số sao</option>
            <option value="5">5 sao</option>
            <option value="4">4 sao</option>
            <option value="3">3 sao</option>
            <option value="2">2 sao</option>
            <option value="1">1 sao</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="PENDING">Chờ duyệt</option>
            <option value="APPROVED">Đã hiển thị</option>
            <option value="HIDDEN">Đã ẩn</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((r) => (
          <div key={r.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-slate-950">{r.productName}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">{r.customerName}</span>
                  <span>·</span>
                  <span>{r.createdAt}</span>
                  <span className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                      />
                    ))}
                  </span>
                </div>
              </div>

              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  r.status === 'APPROVED'
                    ? 'bg-emerald-50 text-emerald-700'
                    : r.status === 'HIDDEN'
                    ? 'bg-rose-50 text-rose-600'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {r.status === 'APPROVED' ? 'Đã duyệt' : r.status === 'HIDDEN' ? 'Đã ẩn' : 'Chờ duyệt'}
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-700">{r.comment}</p>

            {r.reply && (
              <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-900">
                <span className="font-bold">Phản hồi của cửa hàng: </span>
                {r.reply}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
              <div className="flex flex-1 items-center gap-2">
                <input
                  value={replyDrafts[r.id] ?? ''}
                  onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))}
                  placeholder="Viết phản hồi cửa hàng..."
                  className="w-full max-w-sm rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => submitReply(r.id)}
                  className="rounded-xl bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800"
                >
                  Trả lời
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateStatus(r.id, 'APPROVED')}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
                >
                  <Check className="h-3.5 w-3.5" />
                  Duyệt
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus(r.id, 'HIDDEN')}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-600 hover:bg-rose-100"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  Ẩn
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
