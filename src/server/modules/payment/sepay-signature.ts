import crypto from 'node:crypto';

export interface HeaderReader {
  get(name: string): string | null;
}

export function verifySePayWebhook(
  rawBody: string,
  headers: HeaderReader,
  secret: string,
  nowMs = Date.now()
): boolean {
  if (!secret) return false;
  const timestampHeader = headers.get('x-sepay-timestamp');
  const signatureHeader = headers.get('x-sepay-signature');
  if (!timestampHeader || !signatureHeader || !/^\d+$/.test(timestampHeader)) {
    return false;
  }
  const timestamp = Number(timestampHeader);
  const nowSeconds = Math.floor(nowMs / 1000);
  if (!Number.isSafeInteger(timestamp) || Math.abs(nowSeconds - timestamp) > 300) {
    return false;
  }
  const signatureMatch = signatureHeader.match(/^sha256=([a-f0-9]{64})$/i);
  if (!signatureMatch) return false;

  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${timestampHeader}.${rawBody}`)
    .digest();
  const received = Buffer.from(signatureMatch[1], 'hex');
  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
}
