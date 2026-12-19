import { NextResponse } from 'next/server';
import {
  verifySePayWebhook,
  processSePayWebhookPayload,
} from '@/server/modules/payment/sepay.service';

export async function POST(req: Request) {
  const rawBody = await req.text();
  const secret = process.env.SEPAY_WEBHOOK_SECRET || '';

  const isValid = verifySePayWebhook(rawBody, req.headers, secret);
  if (!isValid) {
    return NextResponse.json(
      { error: 'Chữ ký Webhook SePay không hợp lệ hoặc đã hết hạn' },
      { status: 401 }
    );
  }

  try {
    const payload = JSON.parse(rawBody);
    const result = await processSePayWebhookPayload(payload);
    return NextResponse.json({ success: true, ...result }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Lỗi xử lý Webhook SePay' },
      { status: 400 }
    );
  }
}
