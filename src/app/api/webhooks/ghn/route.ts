import { NextResponse } from 'next/server';
import { prisma } from '@/server/infrastructure/prisma';
import { mapGhnStatusToShipmentStatus } from '@/server/modules/shipping/ghn.service';
import { triggerRealtimeEvent } from '@/server/infrastructure/pusher';

export async function POST(req: Request) {
  const payload = await req.json();
  const trackingCode = String(payload.OrderCode || payload.trackingCode || '');
  const rawStatus = String(payload.Status || payload.status || '');

  const mappedStatus = mapGhnStatusToShipmentStatus(rawStatus);
  if (!trackingCode || !mappedStatus) {
    return NextResponse.json({ error: 'Dữ liệu Webhook GHN không hợp lệ' }, { status: 400 });
  }

  const shipment = await prisma.shipment.findUnique({ where: { trackingCode } });
  if (!shipment) {
    return NextResponse.json({ error: 'Không tìm thấy vận đơn' }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.shipment.update({
      where: { id: shipment.id },
      data: {
        status: mappedStatus,
        rawLogs: { push: payload as object },
      },
    });

    if (mappedStatus === 'DELIVERING') {
      await tx.order.update({
        where: { id: shipment.orderId },
        data: { status: 'SHIPPING' },
      });
    } else if (mappedStatus === 'DELIVERED') {
      await tx.order.update({
        where: { id: shipment.orderId },
        data: { status: 'COMPLETED', completedAt: new Date() },
      });
      await tx.serializedUnit.updateMany({
        where: { orderId: shipment.orderId, status: 'ASSIGNED' },
        data: { status: 'SOLD' },
      });
    }
  });

  await triggerRealtimeEvent(`private-order-${shipment.orderId}`, 'order-status-changed', {
    orderId: shipment.orderId,
    shipmentStatus: mappedStatus,
  });

  return NextResponse.json({ success: true, status: mappedStatus });
}
