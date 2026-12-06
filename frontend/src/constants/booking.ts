import type { BookingStatus } from '../types';

export interface BookingStatusConfigItem {
  readonly label: string;
  readonly badgeClass: string;
}

export const BOOKING_STATUS_CONFIG: Record<BookingStatus, BookingStatusConfigItem> = {
  HELD: { label: 'Đang giữ', badgeClass: 'b-wait' },
  PENDING: { label: 'Chờ duyệt', badgeClass: 'b-info' },
  CONFIRMED: { label: 'Đã xác nhận', badgeClass: 'b-ok' },
  REJECTED: { label: 'Bị từ chối', badgeClass: 'b-no' },
  CANCELLED: { label: 'Đã huỷ', badgeClass: 'b-no' },
  EXPIRED: { label: 'Hết hạn', badgeClass: 'b-no' },
};

export const CANCELLABLE_BOOKING_STATUSES: readonly BookingStatus[] = [
  'PENDING',
  'CONFIRMED',
  'HELD',
];

export const HOLD_DURATION_SECONDS = 600;
export const HOLD_DURATION_MINUTES = 10;
export const AVAILABILITY_POLL_INTERVAL_MS = 5000;
export const BOOKING_TIMEZONE_OFFSET = '+07:00';

export const DEFAULT_SLOT_START_HOUR = 6;
export const DEFAULT_SLOT_END_HOUR = 22;
// Staff calendar rows: 6:00 to 22:00 (last slot 22:00–23:00), covering venue opening hours.
export const DEFAULT_CALENDAR_START_HOUR = 6;
export const DEFAULT_CALENDAR_END_HOUR = 23;


export const COURT_STATUS_LABELS = {
  ACTIVE: 'Đang hoạt động',
  INACTIVE: 'Tạm ngưng',
} as const;

export const REPORT_MONTH_OPTIONS: readonly string[] = ['2026-11', '2026-10', '2026-09'];
export const DEFAULT_REPORT_MONTH = '2026-11';
export const DEFAULT_SCHEDULE_DATE = '2026-12-01';

export const DEFAULT_OPENING_HOURS = {
  open: '06:00',
  close: '22:00',
} as const;

export const DEFAULT_PRICE_CONFIG = {
  normal: 80000,
  peak: 120000,
} as const;

export const DASHBOARD_STATUS_COLORS = {
  PENDING: '#b58500',
  CONFIRMED: 'var(--ok)',
  NEGATIVE: 'var(--bad)',
} as const;

// Same tiers as the backend's BookingService.cancel(); the backend's fee is the one stored.
export const CANCELLATION_FREE_HOURS = 24;
export const CANCELLATION_PARTIAL_FEE_HOURS = 6;
export const PARTIAL_CANCELLATION_FEE_RATE = 0.3;

/** Opening / closing time choices, every 30 minutes, in the HH:mm format the API expects. */
export const TIME_OPTIONS: readonly string[] = Array.from({ length: 48 }, (_, i) =>
  `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`,
);
