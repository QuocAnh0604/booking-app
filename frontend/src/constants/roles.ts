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

export const MANAGEMENT_ROLES: readonly Role[] = [
  ROLES.ADMIN,
  ROLES.STAFF,
];
