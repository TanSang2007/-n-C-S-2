import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/client/components/Navbar';
import { Footer } from '@/client/components/Footer';

const inter = Inter({ subsets: ['latin', 'vietnamese'] });

export const metadata: Metadata = {
  title: 'shop. — Khám phá công nghệ mỗi ngày',
  description: 'Cửa hàng trực tuyến phong cách hiện đại, tự động tạo mã VietQR tức thì.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body className={`${inter.className} flex min-h-screen flex-col bg-[#F5F5F7] text-slate-900 antialiased`}>
        <Navbar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
