import { prisma } from '@/server/infrastructure/prisma';
import { StorefrontCatalog, type CatalogProductItem } from '@/client/components/StorefrontCatalog';

export const dynamic = 'force-dynamic';

export default async function ShopUserPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;

  const rawProducts = await prisma.product.findMany({
    where: { isActive: true },
    include: { brand: true, category: true, variants: true },
    orderBy: { createdAt: 'desc' },
  });

  const catalogProducts: CatalogProductItem[] = rawProducts.map((product) => {
    const avail =
      product.variants.length > 0
        ? product.variants.reduce((s, v) => s + (v.onHandStock - v.reservedStock), 0)
        : product.onHandStock - product.reservedStock;

    return {
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      kind: product.kind,
      brandName: product.brand.name,
      categorySlug: product.category.slug,
      categoryName: product.category.name,
      availableStock: avail,
      specs: (product.specs as Record<string, string> | null) ?? null,
      defaultVariantId: product.variants[0]?.id ?? null,
      defaultVariantTitle: product.variants[0]?.title ?? null,
    };
  });

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-950">
            Khám phá sản phẩm công nghệ
          </h1>
          <p className="text-xs text-slate-500">
            Chọn thiết bị chính hãng, thêm vào giỏ và thanh toán VietQR tự động tức thì.
          </p>
        </div>
      </div>

      <StorefrontCatalog
        products={catalogProducts}
        initialQuery={q ?? ''}
        initialCategory={category ?? 'ALL'}
      />
    </div>
  );
}
