import type { Prisma } from '@prisma/client';

export interface StockLineInput {
  productId: string;
  variantId?: string | null;
  quantity: number;
}

export async function reserveOrderStock(
  tx: Prisma.TransactionClient,
  items: StockLineInput[],
  referenceId: string
): Promise<void> {
  for (const item of items) {
    const opKey = `order:${referenceId}:reserve:${item.productId}:${item.variantId ?? 'base'}`;

    if (item.variantId) {
      const variant = await tx.productVariant.findUnique({
        where: { id: item.variantId },
      });
      if (!variant || !variant.isActive) {
        throw new Error('Biến thể sản phẩm không tồn tại hoặc ngừng kinh doanh');
      }
      const available = variant.onHandStock - variant.reservedStock;
      if (available < item.quantity) {
        throw new Error(`Sản phẩm ${variant.title} không đủ tồn kho khả dụng`);
      }

      const updated = await tx.productVariant.updateMany({
        where: {
          id: variant.id,
          stockVersion: variant.stockVersion,
          onHandStock: { gte: variant.reservedStock + item.quantity },
        },
        data: {
          reservedStock: { increment: item.quantity },
          stock: { decrement: item.quantity },
          stockVersion: { increment: 1 },
        },
      });

      if (updated.count !== 1) {
        throw new Error('Xung đột cập nhật tồn kho đồng thời, vui lòng thử lại');
      }

      await tx.inventoryMovement.create({
        data: {
          operationKey: opKey,
          productId: item.productId,
          variantId: item.variantId,
          kind: 'RESERVE',
          deltaOnHand: 0,
          deltaReserved: item.quantity,
          afterAvailable: available - item.quantity,
          beforeVersion: variant.stockVersion,
          afterVersion: variant.stockVersion + 1,
          referenceType: 'ORDER',
          referenceId,
        },
      });
    } else {
      const product = await tx.product.findUnique({
        where: { id: item.productId },
      });
      if (!product || !product.isActive) {
        throw new Error('Sản phẩm không tồn tại hoặc ngừng kinh doanh');
      }
      const available = product.onHandStock - product.reservedStock;
      if (available < item.quantity) {
        throw new Error(`Sản phẩm ${product.name} không đủ tồn kho khả dụng`);
      }

      const updated = await tx.product.updateMany({
        where: {
          id: product.id,
          stockVersion: product.stockVersion,
          onHandStock: { gte: product.reservedStock + item.quantity },
        },
        data: {
          reservedStock: { increment: item.quantity },
          stock: { decrement: item.quantity },
          stockVersion: { increment: 1 },
        },
      });

      if (updated.count !== 1) {
        throw new Error('Xung đột cập nhật tồn kho đồng thời, vui lòng thử lại');
      }

      await tx.inventoryMovement.create({
        data: {
          operationKey: opKey,
          productId: item.productId,
          variantId: null,
          kind: 'RESERVE',
          deltaOnHand: 0,
          deltaReserved: item.quantity,
          afterAvailable: available - item.quantity,
          beforeVersion: product.stockVersion,
          afterVersion: product.stockVersion + 1,
          referenceType: 'ORDER',
          referenceId,
        },
      });
    }
  }
}

export async function releaseOrderStock(
  tx: Prisma.TransactionClient,
  items: StockLineInput[],
  operationPrefix: string
): Promise<void> {
  for (const item of items) {
    const opKey = `${operationPrefix}:${item.productId}:${item.variantId ?? 'base'}`;
    const existing = await tx.inventoryMovement.findUnique({
      where: { operationKey: opKey },
    });
    if (existing) continue;

    if (item.variantId) {
      const variant = await tx.productVariant.findUnique({
        where: { id: item.variantId },
      });
      if (!variant) continue;
      const releaseQty = Math.min(item.quantity, variant.reservedStock);
      const afterAvail = variant.onHandStock - (variant.reservedStock - releaseQty);

      await tx.productVariant.update({
        where: { id: variant.id },
        data: {
          reservedStock: { decrement: releaseQty },
          stock: afterAvail,
          stockVersion: { increment: 1 },
        },
      });

      await tx.inventoryMovement.create({
        data: {
          operationKey: opKey,
          productId: item.productId,
          variantId: item.variantId,
          kind: 'RELEASE',
          deltaOnHand: 0,
          deltaReserved: -releaseQty,
          afterAvailable: afterAvail,
          beforeVersion: variant.stockVersion,
          afterVersion: variant.stockVersion + 1,
          referenceType: 'ORDER_RELEASE',
          referenceId: operationPrefix,
        },
      });
    } else {
      const product = await tx.product.findUnique({
        where: { id: item.productId },
      });
      if (!product) continue;
      const releaseQty = Math.min(item.quantity, product.reservedStock);
      const afterAvail = product.onHandStock - (product.reservedStock - releaseQty);

      await tx.product.update({
        where: { id: product.id },
        data: {
          reservedStock: { decrement: releaseQty },
          stock: afterAvail,
          stockVersion: { increment: 1 },
        },
      });

      await tx.inventoryMovement.create({
        data: {
          operationKey: opKey,
          productId: item.productId,
          variantId: null,
          kind: 'RELEASE',
          deltaOnHand: 0,
          deltaReserved: -releaseQty,
          afterAvailable: afterAvail,
          beforeVersion: product.stockVersion,
          afterVersion: product.stockVersion + 1,
          referenceType: 'ORDER_RELEASE',
          referenceId: operationPrefix,
        },
      });
    }
  }
}
