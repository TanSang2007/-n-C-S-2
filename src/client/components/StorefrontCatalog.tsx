'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useCartStore } from '@/client/stores/cart.store';
import { getProductVisual } from '@/shared/product-media';
import { formatMoneyVnd, toMoneyVnd } from '@/shared/types/money';

export interface CatalogProductItem {
  id: string;
  name: string;
  description: string | null;
  price: string;
  kind: string;
  brandName: string;
  categorySlug: string;
  categoryName: string;
  availableStock: number;
  specs: Record<string, string> | null;
  defaultVariantId: string | null;
  defaultVariantTitle: string | null;
}

export function StorefrontCatalog({
  products,
  initialQuery = '',
  initialCategory = 'ALL',
}: {
  products: CatalogProductItem[];
  initialQuery?: string;
  initialCategory?: string;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'FEATURED' | 'PRICE_ASC' | 'PRICE_DESC'>('FEATURED');
  const [search, setSearch] = useState(initialQuery);
  const [addedId, setAddedId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const map = new Map<string, { name: string; count: number }>();
    products.forEach((p) => {
      const prev = map.get(p.categorySlug);
      map.set(p.categorySlug, { name: p.categoryName, count: (prev?.count ?? 0) + 1 });
    });
    return Array.from(map.entries());
  }, [products]);

  const brands = useMemo(() => {
    const scoped =
      selectedCategory === 'ALL'
        ? products
        : products.filter((p) => p.categorySlug === selectedCategory);
    return Array.from(new Set(scoped.map((p) => p.brandName)));
  }, [products, selectedCategory]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'ALL' && p.categorySlug !== selectedCategory) return false;
      if (selectedBrand !== 'ALL' && p.brandName !== selectedBrand) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.brandName.toLowerCase().includes(q)) return false;
      return true;
    });

    if (sortBy === 'PRICE_ASC') return [...list].sort((a, b) => Number(BigInt(a.price) - BigInt(b.price)));
    if (sortBy === 'PRICE_DESC') return [...list].sort((a, b) => Number(BigInt(b.price) - BigInt(a.price)));
    return list;
  }, [products, selectedCategory, selectedBrand, search, sortBy]);

  function handleQuickAdd(e: React.MouseEvent, p: CatalogProductItem) {
    e.preventDefault();
    e.stopPropagation();
    if (p.availableStock <= 0) return;
    addItem({
      productId: p.id,
      variantId: p.defaultVariantId,
      name: p.name,
      variantTitle: p.defaultVariantTitle ?? '256GB Natural Titanium',
      price: p.price,
      quantity: 1,
    });
    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1300);
  }

  return (
    <section id="catalog" className="space-y-6">
      <div className="space-y-4 rounded-[28px] border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setSelectedCategory('ALL');
              setSelectedBrand('ALL');
            }}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              selectedCategory === 'ALL'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Tất cả ({products.length})
          </button>

          {categories.map(([slug, info]) => (
            <button
              key={slug}
              onClick={() => {
                setSelectedCategory(slug);
                setSelectedBrand('ALL');
              }}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                selectedCategory === slug
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {info.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              THƯƠNG HIỆU:
            </span>
            {['ALL', ...brands].map((b) => (
              <button
                key={b}
                onClick={() => setSelectedBrand(b)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  selectedBrand === b
                    ? 'bg-slate-950 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                }`}
              >
                {b === 'ALL' ? 'Tất cả hãng' : b}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Lọc nhanh tên máy, hãng..."
              className="w-52 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs focus:border-violet-600 focus:bg-white focus:outline-none"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'FEATURED' | 'PRICE_ASC' | 'PRICE_DESC')}
              className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-violet-600 focus:outline-none"
            >
              <option value="FEATURED">Sắp xếp: Nổi bật</option>
              <option value="PRICE_ASC">Giá tăng dần</option>
              <option value="PRICE_DESC">Giá giảm dần</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {filteredProducts.map((p) => {
          const visual = getProductVisual(p.name);
          const currentPrice = toMoneyVnd(p.price);
          const originalPrice = (currentPrice * BigInt(100 + visual.discountPercent)) / BigInt(100);
          const specEntries = p.specs ? Object.entries(p.specs).slice(0, 2) : [];

          return (
            <Link
              key={p.id}
              href={`/products/${p.id}`}
              className="group flex flex-col justify-between overflow-hidden rounded-[26px] border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl"
            >
              <div>
                <div className="relative aspect-[14/10] w-full overflow-hidden rounded-2xl bg-slate-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={visual.imageUrl}
                    alt={p.name}
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                  {visual.badge && (
                    <span className="absolute left-3 top-3 rounded-full bg-violet-600/90 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                      {visual.badge}
                    </span>
                  )}
                </div>

                <div className="mt-3.5">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <span>{p.brandName} · {p.categoryName}</span>
                    <span className="text-emerald-600">● Còn {p.availableStock}</span>
                  </div>

                  <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-[15px] font-extrabold text-slate-900 group-hover:text-violet-600">
                    {p.name}
                  </h3>

                  {p.defaultVariantTitle && (
                    <span className="mt-1.5 inline-block rounded-lg bg-violet-50 px-2.5 py-0.5 text-[11px] font-bold text-violet-700">
                      Phân loại: {p.defaultVariantTitle}
                    </span>
                  )}

                  {specEntries.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {specEntries.map(([k, v]) => (
                        <span
                          key={k}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                        >
                          {v}
                        </span>
                      ))}
                    </div>
                  )}

                  {visual.reviewCount > 0 && (
                    <div className="mt-2.5 flex items-center gap-1 text-[11px] font-bold text-amber-400">
                      <span>★★★★★</span>
                      <span className="text-slate-400">({visual.reviewCount})</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <div className="flex items-baseline justify-between">
                  <div>
                    <p className="text-base font-black text-slate-950">
                      {formatMoneyVnd(currentPrice)}
                    </p>
                    {visual.discountPercent > 0 && (
                      <p className="text-[11px] text-slate-400 line-through">
                        {formatMoneyVnd(originalPrice)}
                      </p>
                    )}
                  </div>
                  {visual.discountPercent > 0 && (
                    <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-extrabold text-rose-600">
                      -{visual.discountPercent}%
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleQuickAdd(e, p)}
                    className={`flex-1 rounded-full py-2 text-xs font-bold transition ${
                      addedId === p.id
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-800 hover:border-violet-600 hover:text-violet-600'
                    }`}
                  >
                    {addedId === p.id ? '✓ Đã thêm' : '+ Thêm giỏ'}
                  </button>
                  <span className="rounded-full bg-slate-950 px-4 py-2 text-xs font-bold text-white transition group-hover:bg-violet-600">
                    Mua ngay
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
