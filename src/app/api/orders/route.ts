import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/server/infrastructure/prisma';
import { reserveOrderStock } from '@/server/modules/inventory/inventory.service';
import { buildVietQrUrl } from '@/server/modules/payment/sepay.service';
import { calculateGhnShippingFee } from '@/server/modules/shipping/ghn.service';
import { serializeBigInt, toMoneyVnd } from '@/shared/types/money';

const CreateOrderSchema = z.object({
  userId: z.string().optional(),
  customerName: z.string().min(2),
  customerPhone: z.string().min(8),
  customerEmail: z.string().email().optional(),
  customerAddress: z.string().min(5),
  districtId: z.number().default(1442),
  wardCode: z.string().default('20101'),
  paymentMethod: z.enum(['VIETQR', 'SHOP_WALLET']).default('VIETQR'),
  couponCode: z.string().optional(),
  note: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string(),
        variantId: z.string().nullable().optional(),
        quantity: z.number().int().positive(),
        expectedPrice: z.string().optional(),
      })
    )
    .min(1),
});

export async function GET() {
  const orders = await prisma.order.findMany({
    include: { items: true, shipment: true, paymentRequest: true },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  return NextResponse.json(serializeBigInt(orders));
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Dữ liệu đặt hàng không hợp lệ', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const orderCode = `DH${Date.now().toString().slice(-9)}`;
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    const createdOrder = await prisma.$transaction(async (tx) => {
      let subtotal = BigInt(0);
      let totalWeight = 0;

      const snapshotItems: Array<{
        productId: string;
        variantId: string | null;
        quantity: number;
        price: bigint;
        productName: string;
        sku: string | null;
        variantTitle: string | null;
        packingLineSnapshot: { weightGrams: number };
      }> = [];

      for (const item of input.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });
        if (!product || !product.isActive) {
          throw new Error(`Sản phẩm ${item.productId} không tồn tại`);
        }

        let unitPrice = product.price;
        let sku: string | null = null;
        let variantTitle: string | null = null;

        if (item.variantId) {
          const variant = await tx.productVariant.findUnique({
            where: { id: item.variantId },
          });
          if (!variant || !variant.isActive) {
            throw new Error(`Biến thể ${item.variantId} không hợp lệ`);
          }
          unitPrice = variant.price;
          sku = variant.sku;
          variantTitle = variant.title;
        }

        if (item.expectedPrice && toMoneyVnd(item.expectedPrice) !== unitPrice) {
          const conflictErr = new Error('Giá sản phẩm vừa thay đổi, vui lòng xác nhận lại');
          (conflictErr as Error & { statusCode?: number }).statusCode = 409;
          throw conflictErr;
        }

        subtotal += unitPrice * BigInt(item.quantity);
        totalWeight += product.weightGrams * item.quantity;

        snapshotItems.push({
          productId: product.id,
          variantId: item.variantId ?? null,
          quantity: item.quantity,
          price: unitPrice,
          productName: product.name,
          sku,
          variantTitle,
          packingLineSnapshot: { weightGrams: product.weightGrams },
        });
      }

      let discountAmount = BigInt(0);
      if (input.couponCode) {
        const coupon = await tx.coupon.findUnique({
          where: { code: input.couponCode.toUpperCase().trim() },
        });
        const now = new Date();
        if (
          coupon &&
          coupon.isActive &&
          coupon.startDate <= now &&
          coupon.endDate >= now &&
          coupon.usedCount < coupon.usageLimit &&
          subtotal >= coupon.minOrderAmount
        ) {
          const updatedCoupon = await tx.coupon.updateMany({
            where: { id: coupon.id, usedCount: { lt: coupon.usageLimit } },
            data: { usedCount: { increment: 1 } },
          });
          if (updatedCoupon.count === 1) {
            if (coupon.discountType === 'FIXED') {
              discountAmount = toMoneyVnd(coupon.discountValue);
            } else if (coupon.discountType === 'PERCENTAGE') {
              const rawDiscount = (subtotal * BigInt(coupon.discountValue)) / BigInt(100);
              discountAmount =
                coupon.maxDiscount && rawDiscount > coupon.maxDiscount
                  ? coupon.maxDiscount
                  : rawDiscount;
            }
          }
        }
      }

      const shippingFee = await calculateGhnShippingFee({
        toDistrictId: input.districtId,
        toWardCode: input.wardCode,
        weightGrams: totalWeight,
        subtotal,
      });

      const totalAmount =
        subtotal - discountAmount + shippingFee > BigInt(0)
          ? subtotal - discountAmount + shippingFee
          : BigInt(0);

      await reserveOrderStock(tx, input.items, orderCode);

      const order = await tx.order.create({
        data: {
          orderCode,
          userId: input.userId ?? null,
          subtotal,
          discountAmount,
          shippingFee,
          totalAmount,
          status: 'PENDING',
          paymentStatus: 'UNPAID',
          paymentMethod: input.paymentMethod,
          couponCode: input.couponCode ?? null,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          customerEmail: input.customerEmail ?? null,
          customerAddress: input.customerAddress,
          districtId: input.districtId,
          wardCode: input.wardCode,
          note: input.note ?? null,
          expiresAt,
          items: { create: snapshotItems },
        },
        include: { items: true },
      });

      if (input.paymentMethod === 'VIETQR') {
        const qrUrl = buildVietQrUrl({
          bankBin: process.env.VIETQR_BANK_BIN || '970422',
          accountNumber: process.env.VIETQR_ACCOUNT_NO || '0325266490',
          accountName: process.env.VIETQR_ACCOUNT_NAME || 'PHUNG NHON HOA',
          amount: totalAmount,
          content: orderCode,
        });

        await tx.paymentRequest.create({
          data: {
            code: orderCode,
            kind: 'ORDER',
            status: 'PENDING',
            amount: totalAmount,
            qrUrl,
            orderId: order.id,
            userId: input.userId ?? null,
            expiresAt,
          },
        });
      }

      return tx.order.findUnique({
        where: { id: order.id },
        include: { items: true, paymentRequest: true },
      });
    });

    return NextResponse.json(serializeBigInt(createdOrder), { status: 201 });
  } catch (err) {
    const error = err as Error & { statusCode?: number };
    return NextResponse.json(
      { error: error.message || 'Lỗi tạo đơn hàng' },
      { status: error.statusCode || 400 }
    );
  }
}
