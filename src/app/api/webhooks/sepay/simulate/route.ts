import { NextResponse } from 'next/server';
import { processSePayWebhookPayload } from '@/server/modules/payment/sepay.service';

export async function POST(req: Request) {
  try {
    const { orderCode, amount } = await req.json();
    const result = await processSePayWebhookPayload({
      id: Date.now(),
      gateway: 'MBBank_Sandbox',
      transferAmount: amount,
      content: `THANH TOAN DON HANG ${orderCode}`,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
