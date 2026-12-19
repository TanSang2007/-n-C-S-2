import { prisma } from '@/server/infrastructure/prisma';
import { formatMoneyVnd } from '@/shared/types/money';

export async function queryAssistantWithGrounding(message: string) {
  const keywords = message
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !['so', 'sánh', 'và', 'giá', 'mua', 'tư', 'vấn'].includes(w));

  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      ...(keywords.length > 0
        ? {
            OR: keywords.map((kw) => ({
              normalizedName: { contains: kw, mode: 'insensitive' },
            })),
          }
        : {}),
    },
    include: {
      brand: true,
      variants: { where: { isActive: true } },
    },
    take: 4,
  });

  const cards = products.map((p) => {
    const totalAvailable =
      p.variants.length > 0
        ? p.variants.reduce((sum, v) => sum + (v.onHandStock - v.reservedStock), 0)
        : p.onHandStock - p.reservedStock;

    return {
      id: p.id,
      name: p.name,
      brand: p.brand.name,
      priceFormatted: formatMoneyVnd(p.price),
      inStock: totalAvailable > 0,
      availableCount: totalAvailable,
      specs: p.specs,
    };
  });

  const reply =
    cards.length > 0
      ? `Dưới đây là thông tin đối chiếu trực tiếp từ kho dữ liệu của Shop QR Payment cho ${cards.length} sản phẩm phù hợp nhất:`
      : 'Hiện chưa tìm thấy sản phẩm khớp từ khóa trong danh mục. Bạn có thể nhập tên dòng máy cụ thể (ví dụ: iPhone 15 Pro Max) để Clawd-Chef kiểm tra tồn kho nhé!';

  return { reply, products: cards };
}
