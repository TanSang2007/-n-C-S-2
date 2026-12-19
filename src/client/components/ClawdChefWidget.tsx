'use client';

import { useState } from 'react';

interface GroundedProduct {
  id: string;
  name: string;
  brand: string;
  priceFormatted: string;
  inStock: boolean;
  availableCount: number;
}

export function ClawdChefWidget() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState<string>('');
  const [products, setProducts] = useState<GroundedProduct[]>([]);

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query }),
      });
      const data = await res.json();
      setReply(data.reply || '');
      setProducts(data.products || []);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 w-88 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl">
          <div className="mb-3 flex items-center justify-between border-b pb-2">
            <div>
              <p className="text-sm font-bold text-slate-900">Trợ lý mua sắm AI Clawd-Chef</p>
              <p className="text-xs text-slate-500">Đối chiếu dữ liệu kho thời gian thực</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-slate-100"
            >
              Đóng
            </button>
          </div>

          <div className="mb-3 max-h-64 space-y-2 overflow-y-auto text-xs">
            {reply && <p className="rounded-xl bg-indigo-50 p-2.5 text-slate-700">{reply}</p>}
            {products.map((p) => (
              <div key={p.id} className="rounded-xl border border-slate-200 p-2.5">
                <p className="text-[10px] font-semibold uppercase text-slate-400">{p.brand}</p>
                <p className="font-semibold text-slate-900">{p.name}</p>
                <p className="font-bold text-indigo-600">{p.priceFormatted}</p>
                <p className={p.inStock ? 'text-emerald-600' : 'text-rose-500'}>
                  {p.inStock ? `● Còn ${p.availableCount} sản phẩm` : '● Hết hàng'}
                </p>
              </div>
            ))}
          </div>

          <form onSubmit={handleAsk} className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm hoặc so sánh sản phẩm..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? '...' : 'Hỏi'}
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-full bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-lg hover:bg-indigo-600"
      >
        <span>✨ Cần tư vấn? Hỏi Clawd-Chef</span>
      </button>
    </div>
  );
}
