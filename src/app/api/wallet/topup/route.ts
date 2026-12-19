import { NextResponse } from 'next/server';
import { prisma } from '@/server/infrastructure/prisma';
import { buildVietQrUrl } from '@/server/modules/payment/sepay.service';
import { serializeBigInt, toMoneyVnd } from '@/shared/types/money';

export async function POST(req: Request) {
  const body = await req.json();
  const userId = body.userId as string;
  const amount = toMoneyVnd(body.amount);

  if (!userId || amount < BigInt(10000)) {
    return NextResponse.json(
      { error: 'Số tiền nạp tối thiểu là 10.000 đ' },
      { status: 400 }
    );
  }

  const topupCode = `NAP${Date.now().toString().slice(-9)}`;
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
  const qrUrl = buildVietQrUrl({
    bankBin: process.env.VIETQR_BANK_BIN || '970422',
    accountNumber: process.env.VIETQR_ACCOUNT_NO || '0325266490',
    accountName: process.env.VIETQR_ACCOUNT_NAME || 'PHUNG NHON HOA',
    amount,
    content: topupCode,
  });

  const paymentReq = await prisma.paymentRequest.create({
    data: {
      code: topupCode,
      kind: 'WALLET_TOPUP',
      status: 'PENDING',
      amount,
      qrUrl,
      userId,
      expiresAt,
    },
  });

  return NextResponse.json(serializeBigInt(paymentReq), { status: 201 });
}
