'use client';

import { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { INITIAL_ADMIN_CONVERSATIONS, type AdminConversation } from '@/shared/local-admin-extra-data';

export default function AdminChatPage() {
  const [conversations, setConversations] = useState<AdminConversation[]>(INITIAL_ADMIN_CONVERSATIONS);
  const [activeId, setActiveId] = useState(INITIAL_ADMIN_CONVERSATIONS[0].id);
  const [draft, setDraft] = useState('');

  const active = conversations.find((c) => c.id === activeId) ?? conversations[0];

  function selectConversation(id: string) {
    setActiveId(id);
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  }

  function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === active.id
          ? {
              ...c,
              lastTime: time,
              messages: [
                ...c.messages,
                { id: `msg-${Date.now()}`, sender: 'staff', text: draft.trim(), time },
              ],
            }
          : c
      )
    );
    setDraft('');
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[11px] text-slate-400">Admin / Khách hàng &amp; CSKH / Tin nhắn trực tuyến</p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-black tracking-tight text-slate-950">
          <MessageSquare className="h-6 w-6 text-blue-600" />
          <span>Hộp thư Chăm sóc Khách hàng</span>
        </h1>
      </div>

      <div className="grid h-[560px] grid-cols-1 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm md:grid-cols-[300px_1fr]">
        {/* Danh sách hội thoại */}
        <div className="overflow-y-auto border-r border-slate-100">
          {conversations.map((c) => {
            const last = c.messages[c.messages.length - 1];
            const selected = c.id === active.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => selectConversation(c.id)}
                className={`flex w-full items-start gap-3 border-b border-slate-100 p-4 text-left transition ${
                  selected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                }`}
              >
                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-black text-indigo-600">
                  {c.customerName.charAt(0)}
                  {c.online && (
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-bold text-slate-900">{c.customerName}</p>
                    <span className="text-[10px] text-slate-400">{c.lastTime}</span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">{last?.text}</p>
                  <div className="mt-1 flex items-center justify-between">
                    {c.orderCode ? (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        {c.orderCode}
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400">Hỏi đáp chung</span>
                    )}
                    {c.unread > 0 && (
                      <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {c.unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Khung chat */}
        <div className="flex min-h-0 flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
            <div>
              <p className="text-sm font-bold text-slate-950">{active.customerName}</p>
              <p className="text-[11px] text-slate-400">{active.email}</p>
            </div>
            {active.orderCode && (
              <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-700">
                Đơn: {active.orderCode}
              </span>
            )}
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/40 p-5">
            {active.messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'staff' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-xs ${
                    m.sender === 'staff'
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <p>{m.text}</p>
                  <p
                    className={`mt-1 text-[10px] ${
                      m.sender === 'staff' ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {m.time}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-slate-100 p-3">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Nhập tin nhắn phản hồi khách hàng..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Gửi</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
