import { prisma } from '@/server/infrastructure/prisma';
import { releaseOrderStock } from '@/server/modules/inventory/inventory.service';
import { triggerRealtimeEvent } from '@/server/infrastructure/pusher';

export async function payOrderWithWallet(userId: string, orderId: string) {
  const result = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order || order.userId !== userId) {
      throw new Error('Đơn hàng không tồn tại hoặc không thuộc quyền sở hữu');
    }
    if (order.paymentStatus !== 'UNPAID' || order.status !== 'PENDING') {
      throw new Error('Đơn hàng không ở trạng thái chờ thanh toán');
    }

    const wallet = await tx.userWallet.findUnique({ where: { userId } });
    if (!wallet || wallet.balance < order.totalAmount) {
      throw new Error('Số dư ví không đủ để thanh toán đơn hàng');
    }

    const walletDeduct = await tx.userWallet.updateMany({
      where: { id: wallet.id, balance: { gte: order.totalAmount } },
      data: { balance: { decrement: order.totalAmount } },
    });
    if (walletDeduct.count !== 1) {
      throw new Error('Số dư ví thay đổi đồng thời, giao dịch bị từ chối');
    }

    await tx.walletTransaction.create({
      data: {
        walletId: wallet.id,
        amount: -order.totalAmount,
        type: 'PURCHASE_PAYMENT',
        orderId: order.id,
        idempotencyKey: `pay:${order.id}`,
        description: `Thanh toán đơn hàng ${order.orderCode}`,
      },
    });

    await tx.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: 'PAID',
        paymentMethod: 'SHOP_WALLET',
        status: 'CONFIRMED',
        confirmedAt: new Date(),
      },
    });

    return {
      orderCode: order.orderCode,
      newBalance: (wallet.balance - order.totalAmount).toString(),
    };
  });

  await triggerRealtimeEvent(`private-user-${userId}`, 'wallet-updated', {
    balance: result.newBalance,
  });

  return { success: true, ...result };
}

export async function refundOrderToWallet(orderId: string) {
  const result = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) {
      return { success: false, error: 'Không tìm thấy đơn hàng' };
    }

    const updateResult = await tx.order.updateMany({
      where: { id: order.id, paymentStatus: 'PAID', status: { not: 'CANCELLED' } },
      data: {
        paymentStatus: order.userId ? 'REFUNDED' : 'PAID',
        status: 'CANCELLED',
        cancelledAt: new Date(),
      },
    });

    if (updateResult.count !== 1) {
      return { success: false, error: 'Đơn hàng đã xử lý hoàn tiền hoặc không hợp lệ' };
    }

    if (
      order.items?.length &&
      order.status !== 'SHIPPING' &&
      order.status !== 'COMPLETED'
    ) {
      await releaseOrderStock(tx, order.items, `order:${order.id}:refund:release`);
    }

    if (order.userId) {
      const wallet = await tx.userWallet.upsert({
        where: { userId: order.userId },
        update: { balance: { increment: order.totalAmount } },
        create: { userId: order.userId, balance: order.totalAmount },
      });

      await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          amount: order.totalAmount,
          type: 'REFUND',
          orderId: order.id,
          idempotencyKey: `refund:${order.id}`,
          description: `Hoàn tiền 100% đơn hàng hủy ${order.orderCode}`,
        },
      });

      return {
        success: true,
        userId: order.userId,
        newBalance: wallet.balance.toString(),
      };
    }

    return { success: true };
  });

  if (result.success && result.userId) {
    await triggerRealtimeEvent(`private-user-${result.userId}`, 'wallet-updated', {
      balance: result.newBalance,
    });
  }

  return result;
}
