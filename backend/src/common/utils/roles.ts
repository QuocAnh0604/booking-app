import { Role } from '../enums/role.enum';

/** Staff and admin manage the catalogue and can see hidden items. */
export const isManagementRole = (user: { role: Role } | null | undefined) =>
  user?.role === Role.STAFF || user?.role === Role.ADMIN;
