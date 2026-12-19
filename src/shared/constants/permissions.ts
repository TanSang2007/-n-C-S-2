export const STAFF_PERMISSIONS = [
  'orders:view',
  'orders:manage',
  'products:view',
  'products:manage',
  'inventory:view',
  'inventory:adjust',
  'coupons:manage',
  'transactions:view',
  'transactions:reconcile',
  'shipments:manage',
  'chat',
  'reviews:moderate',
  'rma:manage',
] as const;

export type StaffPermissionCode = (typeof STAFF_PERMISSIONS)[number];

export function isValidStaffPermission(code: string): code is StaffPermissionCode {
  return (STAFF_PERMISSIONS as readonly string[]).includes(code);
}
