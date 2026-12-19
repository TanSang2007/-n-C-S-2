'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCartStore } from '@/client/stores/cart.store';
import { getProductVisual } from '@/shared/product-media';
import { formatMoneyVnd } from '@/shared/types/money';

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);

  const [product, setProduct] = useState<{
    id: string;
    name: string;
    description?: string;
    price: string;
    kind: string;
    onHandStock: number;
    reservedStock: number;
    specs?: Record<string, string> | null;
    brand: { name: string };
    category: { name: string };
    variants: Array<{
      id: string;
      sku: string;
      title: string;
      color?: string;
      price: string;
      onHandStock: number;
      reservedStock: number;
    }>;
  } | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    fetch(`/api/products/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        setProduct(data);
        if (data?.variants?.length > 0) {
          setSelectedVariantId(data.variants[0].id);
        }
      });
  }, [params.id]);

  if (!product) {
    return <p className="py-16 text-center text-sm text-slate-500">Đang tải thông tin sản phẩm...</p>;
  }

  const visual = getProductVisual(product.name);
  const activeVariant = product.variants.find((v) => v.id === selectedVariantId) ?? null;
  const displayPrice = activeVariant ? activeVariant.price : product.price;
  const availableStock = activeVariant
    ? activeVariant.onHandStock - activeVariant.reservedStock
    : product.onHandStock - product.reservedStock;

  function handleAdd(goCheckout = false) {
    if (!product || availableStock <= 0) return;
    addItem({
      productId: product.id,
      variantId: activeVariant?.id ?? null,
      name: product.name,
      variantTitle: activeVariant?.title ?? null,
      price: displayPrice,
      quantity: qty,
    });
    router.push(goCheckout ? '/checkout' : '/cart');
  }

  return (
    <div className="space-y-5">
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-violet-600">
        ← Quay lại danh sách sản phẩm
      </Link>

      <div className="grid gap-10 rounded-[32px] border border-slate-200/80 bg-white p-6 shadow-sm lg:grid-cols-12 lg:p-10">
        {/* Cột ảnh sản phẩm thật + Thư viện ảnh thu nhỏ */}
        <div className="space-y-3 lg:col-span-5">
          <div className="relative aspect-square overflow-hidden rounded-3xl bg-slate-100">
            <span className="absolute left-4 top-4 z-10 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-slate-700 shadow-sm">
              {product.category.name}
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={visual.gallery[activeImgIndex] || visual.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          {visual.gallery.length > 1 && (
            <div className="flex gap-2.5">
              {visual.gallery.map((img, idx) => (
                <button
                  key={img}
                  onClick={() => setActiveImgIndex(idx)}
                  className={`h-16 w-16 overflow-hidden rounded-2xl border-2 transition ${
                    activeImgIndex === idx ? 'border-violet-600' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Cột thông tin mua hàng */}
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-600">
                {product.brand.name}
              </span>
              {(visual.reviewCount > 0 || visual.soldCount > 0) && (
                <span className="text-xs font-semibold text-amber-500">
                  ★★★★★ ({visual.reviewCount} đánh giá · {visual.soldCount} đã bán)
                </span>
              )}
            </div>

            <h1 className="mt-2 text-3xl font-black text-slate-900">{product.name}</h1>

            <div className="mt-4 flex items-center gap-3">
              <span className="text-3xl font-black text-violet-600">
                {formatMoneyVnd(displayPrice)}
              </span>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                Còn {availableStock} sản phẩm
              </span>
            </div>

            <p className="mt-4 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-600">
              {product.description}
            </p>

            {/* Bảng thông số kỹ thuật */}
            {product.specs && Object.keys(product.specs).length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {Object.entries(product.specs).map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-slate-50 px-3 py-2 text-xs">
                    <p className="text-[10px] text-slate-400">{k}</p>
                    <p className="font-bold text-slate-800">{v}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Chọn biến thể */}
            {product.variants.length > 0 && (
              <div className="mt-6 space-y-3">
                <p className="text-xs text-slate-500">
                  Phiên bản: <strong className="text-slate-900">{activeVariant?.title}</strong>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((v) => {
                    const active = selectedVariantId === v.id;
                    return (
                      <button
                        key={v.id}
                        onClick={() => setSelectedVariantId(v.id)}
                        className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                          active
                            ? 'bg-violet-600 text-white shadow-sm'
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {active ? `✓ ${v.title}` : v.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Số lượng */}
            <div className="mt-6 flex items-center gap-4">
              <span className="text-xs text-slate-500">Số lượng:</span>
              <div className="flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-1">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="h-7 w-7 rounded-full text-sm font-bold hover:bg-white"
                >
                  -
                </button>
                <span className="w-8 text-center text-xs font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(availableStock, q + 1))}
                  className="h-7 w-7 rounded-full text-sm font-bold hover:bg-white"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleAdd(false)}
                disabled={availableStock <= 0}
                className="rounded-full border border-slate-200 bg-white py-3.5 text-xs font-bold text-slate-900 hover:bg-slate-50 disabled:opacity-40"
              >
                🛍 Thêm vào giỏ
              </button>
              <button
                onClick={() => handleAdd(true)}
                disabled={availableStock <= 0}
                className="rounded-full bg-violet-600 py-3.5 text-xs font-bold text-white shadow-lg shadow-violet-600/25 hover:bg-violet-700 disabled:opacity-40"
              >
                ⚡ Mua ngay
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center text-[11px] font-medium text-slate-500">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/70 py-2.5">
                🚚 Freeship từ 500k
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/70 py-2.5">
                🛡️ Chính hãng 100%
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/70 py-2.5">
                🔄 Đổi trả 7 ngày
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
