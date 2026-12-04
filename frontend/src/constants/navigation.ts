import { ROUTES } from './routes';

export interface NavItem {
  readonly to: string;
  readonly label: string;
  readonly end?: boolean;
}

export const CUSTOMER_NAV_LINKS: readonly NavItem[] = [
  { to: ROUTES.HOME, label: 'Đặt sân' },
  { to: ROUTES.MY_BOOKINGS, label: 'Lịch sử booking' },
];

export const MANAGEMENT_NAV_ITEMS: readonly NavItem[] = [
  { to: ROUTES.ADMIN, label: 'Báo cáo', end: true },
  { to: ROUTES.ADMIN_BOOKINGS, label: 'Quản lý booking' },
  { to: ROUTES.ADMIN_CALENDAR, label: 'Lịch các sân' },
  { to: ROUTES.ADMIN_VENUES, label: 'Quản lý khu vực sân' },
  { to: ROUTES.ADMIN_COURTS, label: 'Quản lý sân' },
  { to: ROUTES.ADMIN_PROVIDERS, label: 'Nhà cung cấp' },
  { to: ROUTES.ADMIN_CATEGORIES, label: 'Môn thể thao' },
];

export const ADMIN_USERS_NAV_ITEM: NavItem = {
  to: ROUTES.ADMIN_USERS,
  label: 'Người dùng',
};
