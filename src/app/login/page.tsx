'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Email hoặc mật khẩu không đúng.');
        setLoading(false);
        return;
      }

      router.push(data.user?.role === 'ADMIN' ? '/admin' : '/shop');
      router.refresh();
    } catch {
      setError('Không thể kết nối máy chủ. Vui lòng thử lại.');
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-3rem)] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-[32px] border border-slate-200/80 bg-white p-8 shadow-sm sm:p-10">
        {/* Logo & Tiêu đề giống 100% ảnh mẫu */}
        <div className="text-center">
          <Link href="/" className="inline-block text-2xl font-black tracking-tight text-slate-950">
            shop<span className="text-violet-600">.</span>
          </Link>
          <h1 className="mt-4 text-2xl font-black text-slate-950">Đăng nhập</h1>
          <p className="mt-1.5 text-xs text-slate-400">
            Chào mừng bạn quay lại mua sắm
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-600">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Mật khẩu</label>
              <Link
                href="/login"
                onClick={(e) => {
                  e.preventDefault();
                  setEmail('khachhang@gmail.com');
                  setPassword('User@123456');
                }}
                className="text-xs font-semibold text-violet-600 hover:underline"
              >
                Điền nhanh tài khoản mẫu?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-slate-950 py-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-violet-600 disabled:opacity-60"
          >
            <span>{loading ? 'Đang đăng nhập...' : 'Đăng nhập'}</span>
            <span>→</span>
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          Chưa có tài khoản?{' '}
          <Link href="/register" className="font-bold text-slate-950 hover:text-violet-600">
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
