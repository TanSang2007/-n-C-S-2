import { NextResponse } from 'next/server';
import type { OrderStatus, PaymentStatus } from '@prisma/client';
import { prisma } from '@/server/infrastructure/prisma';
import { validateOrderTransition } from '@/server/modules/orders/orders.fsm';
import { releaseOrderStock } from '@/server/modules/inventory/inventory.service';
import { refundOrderToWallet } from '@/server/modules/wallet/wallet.service';
import { serializeBigInt } from '@/shared/types/money';

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, paymentRequest: true, shipment: true },
  });
  if (!order) {
    return NextResponse.json({ error: 'Không tìm thấy đơn hàng' }, { status: 404 });
  }
  return NextResponse.json(serializeBigInt(order));
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await req.json();
  const nextStatus = body.status as OrderStatus | undefined;
  const nextPaymentStatus = body.paymentStatus as PaymentStatus | undefined;

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!order) {
    return NextResponse.json({ error: 'Không tìm thấy đơn hàng' }, { status: 404 });
  }

  const invalidReason = validateOrderTransition(
    order.status,
    order.paymentStatus,
    nextStatus,
    nextPaymentStatus
  );
  if (invalidReason) {
    return NextResponse.json({ error: invalidReason }, { status: 400 });
  }

  if (nextStatus === 'CANCELLED') {
    if (order.paymentStatus === 'PAID') {
      const refundResult = await refundOrderToWallet(order.id);
      if (!refundResult.success) {
        return NextResponse.json({ error: refundResult.error }, { status: 400 });
      }
      return NextResponse.json({ success: true, refunded: true });
    }

    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: { status: 'CANCELLED', cancelledAt: new Date() },
      });
      await releaseOrderStock(tx, order.items, `order:${order.id}:cancel:release`);
    });
    return NextResponse.json({ success: true, refunded: false });
  }

  const updated = await prisma.order.update({
    where: { id: order.id },
    data: {
      ...(nextStatus ? { status: nextStatus } : {}),
      ...(nextPaymentStatus ? { paymentStatus: nextPaymentStatus } : {}),
      ...(nextStatus === 'COMPLETED' ? { completedAt: new Date() } : {}),
    },
  });

  return NextResponse.json(serializeBigInt(updated));
}
