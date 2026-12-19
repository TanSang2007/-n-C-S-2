import { NextResponse } from 'next/server';
import { payOrderWithWallet } from '@/server/modules/wallet/wallet.service';

export async function POST(req: Request) {
  try {
    const { userId, orderId } = await req.json();
    if (!userId || !orderId) {
      return NextResponse.json({ error: 'Thiếu thông tin userId hoặc orderId' }, { status: 400 });
    }
    const result = await payOrderWithWallet(userId, orderId);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
