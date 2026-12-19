'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, Bot, Headphones, Paperclip, Send } from 'lucide-react';
import {
  INITIAL_AI_MESSAGES,
  INITIAL_STAFF_MESSAGES,
  QUICK_ORDER_CODES,
  type ChatMsg,
} from '@/shared/local-storefront-data';

type ChatTab = 'AI' | 'STAFF';

const AI_PROMPTS = [
  'Tư vấn chuột không dây dưới 2.5 triệu',
  'Cách nạp tiền Ví Shop qua VietQR',
  'Chính sách hủy đơn & hoàn tiền tự động',
];

function buildAiReply(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('chuột') || lower.includes('logitech')) {
    return 'Gợi ý cho bạn: Logitech MX Master 3S (2.390.000 ₫) pin lâu, con lăn MagSpeed; hoặc Logitech Lift Ergonomic (1.490.000 ₫) chống mỏi cổ tay. Bạn muốn xem thêm thông số mẫu nào?';
  }
  if (lower.includes('vietqr') || lower.includes('nạp') || lower.includes('ví')) {
    return 'Bạn vào mục Ví Shop (/wallet) -> chọn "Nạp tiền VietQR", chọn mệnh giá và chuyển khoản đúng nội dung có tiền tố NAPxxxxxx. Hệ thống sẽ cộng tiền tự động qua Webhook sau vài giây.';
  }
  if (lower.includes('hủy') || lower.includes('hoàn')) {
    return 'Khi đơn hàng đã thanh toán bị hủy, hệ thống sẽ tự động hoàn 100% giá trị đơn về Ví Shop (/wallet) ngay lập tức và chống hoàn trùng bằng cơ chế Atomic CAS.';
  }
  return 'Cảm ơn câu hỏi của bạn! Mình đã ghi nhận yêu cầu. Nếu cần kiểm tra trực tiếp mã đơn hàng hoặc vận đơn GHN, bạn có thể chuyển sang tab "Hỗ trợ trực tuyến (CSKH)" ngay phía trên.';
}

function nowTime() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export default function ChatPage() {
  const [tab, setTab] = useState<ChatTab>('AI');
  const [aiMessages, setAiMessages] = useState<ChatMsg[]>(INITIAL_AI_MESSAGES);
  const [staffMessages, setStaffMessages] = useState<ChatMsg[]>(INITIAL_STAFF_MESSAGES);
  const [attachedOrder, setAttachedOrder] = useState<string>('');
  const [draft, setDraft] = useState('');

  const messages = tab === 'AI' ? aiMessages : staffMessages;

  function sendText(raw: string) {
    const text = raw.trim();
    if (!text) return;

    const userMsg: ChatMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      time: nowTime(),
      orderCode: attachedOrder || undefined,
    };

    if (tab === 'AI') {
      const botMsg: ChatMsg = {
        id: `b-${Date.now() + 1}`,
        sender: 'bot',
        text: buildAiReply(text),
        time: nowTime(),
      };
      setAiMessages((prev) => [...prev, userMsg, botMsg]);
    } else {
      const staffReply: ChatMsg = {
        id: `s-${Date.now() + 1}`,
        sender: 'staff',
        text: attachedOrder
          ? `Mình đã tiếp nhận yêu cầu cho đơn ${attachedOrder}. Nhân viên phụ trách sẽ phản hồi chi tiết ngay ạ!`
          : 'Mình đã nhận được tin nhắn của bạn và đang kiểm tra thông tin. Bạn chờ chút nhé!',
        time: nowTime(),
      };
      setStaffMessages((prev) => [...prev, userMsg, staffReply]);
    }

    setDraft('');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    sendText(draft);
  }

  return (
    <div className="min-h-screen bg-[#F7F7FB] px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-violet-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Quay lại Khám phá</span>
            </Link>
            <h1 className="mt-1.5 text-2xl font-black tracking-tight text-slate-950">
              Trò chuyện &amp; Hỗ trợ trực tuyến
            </h1>
          </div>

          <div className="flex items-center rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setTab('AI')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === 'AI'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Bot className="h-4 w-4" />
              <span>Trợ lý AI Clawd-Chef</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('STAFF')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === 'STAFF'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Headphones className="h-4 w-4" />
              <span>Hỗ trợ CSKH</span>
            </button>
          </div>
        </div>

        {/* Chat window */}
        <section className="flex h-[560px] flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
          {/* Status bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                  tab === 'AI' ? 'bg-violet-100 text-violet-700' : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                {tab === 'AI' ? <Bot className="h-5 w-5" /> : <Headphones className="h-5 w-5" />}
              </span>
              <div>
                <p className="text-sm font-bold text-slate-950">
                  {tab === 'AI' ? 'Clawd-Chef AI' : 'Nhân viên CSKH trực tuyến'}
                </p>
                <p className="flex items-center gap-1.5 text-[11px] text-emerald-600">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>{tab === 'AI' ? 'Phản hồi tức thì 24/7' : 'Sẵn sàng hỗ trợ'}</span>
                </p>
              </div>
            </div>

            {tab === 'STAFF' && (
              <div className="flex items-center gap-2 text-xs">
                <Paperclip className="h-3.5 w-3.5 text-slate-400" />
                <select
                  value={attachedOrder}
                  onChange={(e) => setAttachedOrder(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700"
                >
                  <option value="">Đính kèm mã đơn (tùy chọn)</option>
                  {QUICK_ORDER_CODES.map((code) => (
                    <option key={code} value={code}>
                      Đơn {code}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/40 p-5">
            {messages.map((m) => {
              const isUser = m.sender === 'user';
              return (
                <div key={m.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed sm:text-sm ${
                      isUser
                        ? 'bg-violet-600 text-white shadow-sm'
                        : 'border border-slate-200/80 bg-white text-slate-800 shadow-sm'
                    }`}
                  >
                    {m.orderCode && (
                      <span className="mb-1 inline-block rounded-md bg-white/20 px-2 py-0.5 font-mono text-[10px] font-bold">
                        Đơn: {m.orderCode}
                      </span>
                    )}
                    <p>{m.text}</p>
                    <p
                      className={`mt-1 text-[10px] ${
                        isUser ? 'text-violet-200' : 'text-slate-400'
                      }`}
                    >
                      {m.time}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick prompts for AI */}
          {tab === 'AI' && (
            <div className="flex flex-wrap gap-2 border-t border-slate-100 bg-white px-4 pt-3">
              {AI_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => sendText(p)}
                  className="rounded-full border border-violet-200 bg-violet-50/60 px-3 py-1 text-[11px] font-semibold text-violet-700 transition hover:bg-violet-100"
                >
                  {p}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-slate-100 bg-white p-3.5">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                tab === 'AI'
                  ? 'Hỏi Clawd-Chef về sản phẩm, ưu đãi, VietQR...'
                  : 'Nhập tin nhắn gửi nhân viên CSKH...'
              }
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs focus:border-violet-600 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-violet-700"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Gửi</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
