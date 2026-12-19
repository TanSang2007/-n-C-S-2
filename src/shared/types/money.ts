export type MoneyVnd = bigint;

export type JsonSafe<T> = T extends bigint
  ? string
  : T extends Date
    ? string
    : T extends (infer U)[]
      ? JsonSafe<U>[]
      : T extends object
        ? { [K in keyof T]: JsonSafe<T[K]> }
        : T;

export function toMoneyVnd(value: string | number | bigint | null | undefined): MoneyVnd {
  if (typeof value === 'bigint') return value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return BigInt(0);
    return BigInt(Math.round(value));
  }
  if (typeof value === 'string') {
    const cleaned = value.replace(/[^\d-]/g, '');
    if (!cleaned || cleaned === '-') return BigInt(0);
    try {
      return BigInt(cleaned);
    } catch {
      return BigInt(0);
    }
  }
  return BigInt(0);
}

export function formatMoneyVnd(amount: MoneyVnd | string | number): string {
  const val = toMoneyVnd(amount);
  const formatted = val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formatted} đ`;
}

export function serializeBigInt<T>(data: T): JsonSafe<T> {
  if (typeof data === 'bigint') {
    return data.toString() as JsonSafe<T>;
  }
  if (data === null || data === undefined) {
    return data as JsonSafe<T>;
  }
  if (data instanceof Date) {
    return data.toISOString() as JsonSafe<T>;
  }
  if (Array.isArray(data)) {
    return data.map((item) => serializeBigInt(item)) as JsonSafe<T>;
  }
  if (typeof data === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      result[key] = serializeBigInt(value);
    }
    return result as JsonSafe<T>;
  }
  return data as JsonSafe<T>;
}