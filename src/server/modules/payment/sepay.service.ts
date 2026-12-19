import crypto from 'node:crypto';
import { prisma } from '@/server/infrastructure/prisma';
import { triggerRealtimeEvent } from '@/server/infrastructure/pusher';
import { toMoneyVnd } from '@/shared/types/money';
import { verifySePayWebhook } from './sepay-signature';

export { verifySePayWebhook } from './sepay-signature';

export function buildVietQrUrl(params: {
  bankBin: string;
  accountNumber: string;
  accountName: string;
  amount: bigint;
  content: string;
}): string {
  const { bankBin, accountNumber, accountName, amount, content } = params;
  const query = new URLSearchParams({
    amount: amount.toString(),
    addInfo: content,
    accountName,
  });
  return `https://img.vietqr.io/image/${bankBin}-${accountNumber}-compact2.png?${query.toString()}`;
}

export async function processSePayWebhookPayload(payload: {
  id?: string | number;
  gateway?: string;
  transferAmount: number | string;
  content: string;
}) {
  const bankTransId = payload.id ? `sepay:${payload.id}` : null;
  const fingerprint = crypto
    .createHash('sha256')
    .update(bankTransId ?? `${payload.gateway}:${payload.transferAmount}:${payload.content}`)
    .digest('hex');

  const existing = await prisma.bankTransfer.findUnique({
    where: { fingerprint },
  });
  if (existing) {
    return { status: 'DUPLICATE_IGNORED', transferId: existing.id };
  }

  const receivedAmount = toMoneyVnd(payload.transferAmount);
  const codeMatch = payload.content.toUpperCase().match(/\b(DH\d+|NAP\d+)\b/);
  const matchedCode = codeMatch ? codeMatch[1] : null;

  if (!matchedCode) {
    const transfer = await prisma.bankTransfer.create({
      data: {
        fingerprint,
        bankTransId,
        gateway: payload.gateway,
        amount: receivedAmount,
        description: payload.content,
        status: 'PENDING_REVIEW',
        reviewReason: 'Không tìm thấy mã đơn hàng (DH...) hoặc mã nạp ví (NAP...)',
        rawWebhookData: payload as object,
      },
    });
    return { status: 'PENDING_REVIEW', transferId: transfer.id };
  }

  const paymentReq = await prisma.paymentRequest.findUnique({
    where: { code: matchedCode },
  });

  if (
    !paymentReq ||
    paymentReq.status !== 'PENDING' ||
    receivedAmount < paymentReq.amount
  ) {
    const reason = !paymentReq
      ? 'Mã giao dịch không tồn tại trong hệ thống'
      : paymentReq.status !== 'PENDING'
        ? `Yêu cầu thanh toán đang ở trạng thái ${paymentReq.status}`
        : `Chuyển thiếu tiền: nhận ${receivedAmount}đ / yêu cầu ${paymentReq.amount}đ`;

    const transfer = await prisma.bankTransfer.create({
      data: {
        fingerprint,
        bankTransId,
        gateway: payload.gateway,
        amount: receivedAmount,
        description: payload.content,
        status: 'PENDING_REVIEW',
        reviewReason: reason,
        orderId: paymentReq?.orderId ?? null,
        rawWebhookData: payload as object,
      },
    });
    return { status: 'PENDING_REVIEW', transferId: transfer.id };
  }

  const result = await prisma.$transaction(async (tx) => {
    await tx.paymentRequest.update({
      where: { id: paymentReq.id },
      data: { status: 'COMPLETED', completedAt: new Date() },
    });

    if (paymentReq.kind === 'ORDER' && paymentReq.orderId) {
      await tx.order.update({
        where: { id: paymentReq.orderId },
        data: {
          paymentStatus: 'PAID',
          status: 'CONFIRMED',
          confirmedAt: new Date(),
        },
      });

      const transfer = await tx.bankTransfer.create({
        data: {
          fingerprint,
          bankTransId,
          gateway: payload.gateway,
          amount: receivedAmount,
          description: payload.content,
          status: 'APPLIED_ORDER',
          orderId: paymentReq.orderId,
          rawWebhookData: payload as object,
        },
      });

      await tx.adminAuditLog.create({
        data: {
          operationKey: `tg:order:${paymentReq.orderId}`,
          actorId: 'SYSTEM',
          actorRole: 'SYSTEM',
          action: 'TELEGRAM_OUTBOX',
          entityType: 'Order',
          entityId: paymentReq.orderId,
          afterState: { code: matchedCode, amount: receivedAmount.toString() },
        },
      });

      return { kind: 'ORDER' as const, orderId: paymentReq.orderId, transferId: transfer.id };
    }

    if (paymentReq.kind === 'WALLET_TOPUP' && paymentReq.userId) {
      const wallet = await tx.userWallet.upsert({
        where: { userId: paymentReq.userId },
        update: { balance: { increment: receivedAmount } },
        create: { userId: paymentReq.userId, balance: receivedAmount },
      });

      await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          amount: receivedAmount,
          type: 'TOPUP',
          idempotencyKey: `topup:${fingerprint}`,
          description: `Nạp tiền Ví Shop qua VietQR — ${matchedCode}`,
        },
      });

      const transfer = await tx.bankTransfer.create({
        data: {
          fingerprint,
          bankTransId,
          gateway: payload.gateway,
          amount: receivedAmount,
          description: payload.content,
          status: 'APPLIED_TOPUP',
          rawWebhookData: payload as object,
        },
      });

      return {
        kind: 'WALLET_TOPUP' as const,
        userId: paymentReq.userId,
        newBalance: wallet.balance.toString(),
        transferId: transfer.id,
      };
    }

    throw new Error('Loại yêu cầu thanh toán không hợp lệ');
  });

  if (result.kind === 'ORDER') {
    await triggerRealtimeEvent(`private-order-${result.orderId}`, 'payment-success', {
      orderId: result.orderId,
      code: matchedCode,
    });
  } else if (result.kind === 'WALLET_TOPUP') {
    await triggerRealtimeEvent(`private-user-${result.userId}`, 'wallet-updated', {
      balance: result.newBalance,
    });
  }

  return { status: 'MATCHED', ...result };
}
