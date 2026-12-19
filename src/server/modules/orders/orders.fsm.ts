import type { OrderStatus, PaymentStatus } from '@prisma/client';

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED', 'EXPIRED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPING', 'CANCELLED'],
  SHIPPING: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
  EXPIRED: [],
};

export function validateOrderTransition(
  currentStatus: OrderStatus,
  currentPaymentStatus: PaymentStatus,
  nextStatus?: OrderStatus,
  nextPaymentStatus?: PaymentStatus
): string | null {
  if (currentStatus === 'CANCELLED' && nextStatus && nextStatus !== 'CANCELLED') {
    return 'Không thể chuyển trạng thái đơn hàng đã hủy';
  }
  if (currentPaymentStatus === 'EXPIRED' && nextPaymentStatus === 'PAID') {
    return 'Không thể xác nhận thanh toán cho đơn hàng đã hết hạn';
  }
  if (nextStatus && nextStatus !== currentStatus) {
    const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
    if (!allowed.includes(nextStatus)) {
      return `Chuyển trạng thái không hợp lệ từ ${currentStatus} sang ${nextStatus}`;
    }
  }
  const effectivePaymentStatus = nextPaymentStatus || currentPaymentStatus;
  if (
    (nextStatus === 'COMPLETED' || nextStatus === 'SHIPPING') &&
    effectivePaymentStatus !== 'PAID'
  ) {
    return 'Chỉ có thể giao hoặc hoàn tất đơn hàng đã thanh toán';
  }
  return null;
}
