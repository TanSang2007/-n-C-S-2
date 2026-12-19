import { NextResponse } from 'next/server';
import { calculateGhnShippingFee } from '@/server/modules/shipping/ghn.service';
import { toMoneyVnd } from '@/shared/types/money';

export async function POST(req: Request) {
  const body = await req.json();
  const fee = await calculateGhnShippingFee({
    toDistrictId: Number(body.districtId || 1442),
    toWardCode: String(body.wardCode || '20101'),
    weightGrams: Number(body.weightGrams || 500),
    subtotal: toMoneyVnd(body.subtotal || 0),
  });
  return NextResponse.json({ shippingFee: fee.toString() });
}
