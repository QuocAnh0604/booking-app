import { MANAGEMENT_ROLES } from '../constants';

export function isManagementRole(role?: string | null): boolean {
  if (!role) return false;
  const normalized = role.toUpperCase();
  return MANAGEMENT_ROLES.some((item) => item === normalized);
}

export function hasRequiredRole(
  role: string | null | undefined,
  allowedRoles: readonly string[],
): boolean {
  if (!role) return false;
  const normalized = role.toUpperCase();
  return allowedRoles.some((allowed) => allowed.toUpperCase() === normalized);
}
