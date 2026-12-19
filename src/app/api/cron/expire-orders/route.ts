import { NextResponse } from 'next/server';
import { prisma } from '@/server/infrastructure/prisma';
import { releaseOrderStock } from '@/server/modules/inventory/inventory.service';

export async function POST() {
  const now = new Date();
  const expiredOrders = await prisma.order.findMany({
    where: {
      status: 'PENDING',
      paymentStatus: 'UNPAID',
      expiresAt: { lt: now },
    },
    include: { items: true },
    take: 100,
  });

  let processedCount = 0;
  for (const order of expiredOrders) {
    await prisma.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: { id: order.id, status: 'PENDING', paymentStatus: 'UNPAID' },
        data: { status: 'EXPIRED', paymentStatus: 'EXPIRED' },
      });
      if (updated.count === 1) {
        await releaseOrderStock(tx, order.items, `order:${order.id}:expire:release`);
        await tx.paymentRequest.updateMany({
          where: { orderId: order.id, status: 'PENDING' },
          data: { status: 'EXPIRED' },
        });
        processedCount++;
      }
    });
  }

  return NextResponse.json({ success: true, expiredCount: processedCount });
}
