import { NextResponse } from 'next/server';
import { prisma } from '@/server/infrastructure/prisma';
import { serializeBigInt } from '@/shared/types/money';

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { brand: true, category: true, variants: { where: { isActive: true } } },
  });
  if (!product) {
    return NextResponse.json({ error: 'Không tìm thấy sản phẩm' }, { status: 404 });
  }
  return NextResponse.json(serializeBigInt(product));
}
