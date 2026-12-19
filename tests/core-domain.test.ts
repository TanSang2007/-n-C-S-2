import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { toMoneyVnd, formatMoneyVnd, serializeBigInt } from '../src/shared/types/money.ts';
import { hashSecret, verifySecret } from '../src/server/modules/auth/password.service.ts';
import { validateOrderTransition } from '../src/server/modules/orders/orders.fsm.ts';
import { verifySePayWebhook } from '../src/server/modules/payment/sepay-signature.ts';

test('MoneyVnd: hạch toán BigInt không sai số và định dạng chuẩn VND', () => {
  const price = toMoneyVnd('29990000');
  const discount = toMoneyVnd(50000);
  assert.equal(price - discount, BigInt(29940000));
  assert.equal(formatMoneyVnd(price), '29.990.000 đ');
  assert.deepEqual(serializeBigInt({ price, items: [{ price: discount }] }), {
    price: '29990000',
    items: [{ price: '50000' }],
  });
});

test('Argon2id: băm và xác thực mật khẩu/OTP chuẩn RFC 9106', async () => {
  const hashed = await hashSecret('MatKhau@2026');
  assert.equal(await verifySecret(hashed, 'MatKhau@2026'), true);
  assert.equal(await verifySecret(hashed, 'SaiMatKhau'), false);
});

test('Order FSM: chặn xuất kho khi chưa thanh toán và cấm khôi phục đơn đã hủy', () => {
  assert.equal(
    validateOrderTransition('PENDING', 'UNPAID', 'SHIPPING'),
    'Chuyển trạng thái không hợp lệ từ PENDING sang SHIPPING'
  );
  assert.equal(
    validateOrderTransition('PROCESSING', 'UNPAID', 'SHIPPING'),
    'Chỉ có thể giao hoặc hoàn tất đơn hàng đã thanh toán'
  );
  assert.equal(
    validateOrderTransition('CANCELLED', 'REFUNDED', 'CONFIRMED'),
    'Không thể chuyển trạng thái đơn hàng đã hủy'
  );
  assert.equal(validateOrderTransition('CONFIRMED', 'PAID', 'PROCESSING'), null);
});

test('SePay Webhook: xác thực HMAC-SHA256 hợp lệ và từ chối gói tin quá hạn / sai chữ ký', () => {
  const secret = 'sepay_secret_test';
  const rawBody = JSON.stringify({ id: 99768454, transferAmount: 29990000, content: 'DH261129089' });
  const nowMs = 1760000000000;
  const ts = Math.floor(nowMs / 1000).toString();
  const sig = crypto.createHmac('sha256', secret).update(`${ts}.${rawBody}`).digest('hex');

  const validHeaders = new Headers({
    'x-sepay-timestamp': ts,
    'x-sepay-signature': `sha256=${sig}`,
  });
  assert.equal(verifySePayWebhook(rawBody, validHeaders, secret, nowMs), true);

  const badHeaders = new Headers({
    'x-sepay-timestamp': ts,
    'x-sepay-signature': `sha256=${'0'.repeat(64)}`,
  });
  assert.equal(verifySePayWebhook(rawBody, badHeaders, secret, nowMs), false);

  assert.equal(verifySePayWebhook(rawBody, validHeaders, secret, nowMs + 305 * 1000), false);
});
