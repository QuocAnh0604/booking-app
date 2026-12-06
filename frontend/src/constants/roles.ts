import type { Role } from '../types';

export const ROLES = {
  CUSTOMER: 'CUSTOMER',
  STAFF: 'STAFF',
  ADMIN: 'ADMIN',
} as const satisfies Record<Role, Role>;

export const ALL_ROLES: readonly Role[] = [
  ROLES.CUSTOMER,
  ROLES.STAFF,
  ROLES.ADMIN,
];

export const ROLE_LABELS: Readonly<Record<Role, string>> = {
  CUSTOMER: 'Khách hàng',
  STAFF: 'Nhân viên',
  ADMIN: 'Quản trị viên',
};

export const MANAGEMENT_ROLES: readonly Role[] = [
  ROLES.ADMIN,
  ROLES.STAFF,
];
