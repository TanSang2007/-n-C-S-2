import type { ShipmentStatus } from '@prisma/client';
import { toMoneyVnd } from '@/shared/types/money';

export function mapGhnStatusToShipmentStatus(ghnStatus: string): ShipmentStatus | null {
  const normalized = ghnStatus.toLowerCase().trim();
  const map: Record<string, ShipmentStatus> = {
    ready_to_pick: 'PICKING',
    picking: 'PICKING',
    storing: 'DELIVERING',
    transporting: 'DELIVERING',
    delivering: 'DELIVERING',
    delivered: 'DELIVERED',
    return: 'RETURNED',
    returned: 'RETURNED',
    cancel: 'CANCELLED',
  };
  return map[normalized] ?? null;
}

export async function calculateGhnShippingFee(params: {
  toDistrictId: number;
  toWardCode: string;
  weightGrams: number;
  subtotal: bigint;
}): Promise<bigint> {
  if (params.subtotal >= BigInt(500000)) {
    return BigInt(0);
  }

  const ghnToken = process.env.GHN_API_TOKEN;
  const ghnShopId = process.env.GHN_SHOP_ID;

  if (ghnToken && ghnShopId) {
    try {
      const res = await fetch(
        'https://online-gateway.ghn.vn/shiip/public-api/v2/shipping-order/fee',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Token: ghnToken,
            ShopId: ghnShopId,
          },
          body: JSON.stringify({
            service_type_id: 2,
            to_district_id: params.toDistrictId,
            to_ward_code: params.toWardCode,
            weight: Math.max(200, params.weightGrams),
          }),
        }
      );
      const data = await res.json();
      if (data?.code === 200 && data?.data?.total) {
        return toMoneyVnd(data.data.total);
      }
    } catch {
      // Fallback
    }
  }

  return BigInt(30000);
}
