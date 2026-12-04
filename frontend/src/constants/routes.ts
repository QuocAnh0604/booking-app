export const ROUTES = {
  LANDING: '/',
  INDEX_ALIAS: '/index',
  LOGIN: '/login',
  REGISTER: '/register',
  STATES: '/states',
  LOADING: '/loading',
  ERROR_MODAL: '/error-modal',
  HOME: '/home',
  VENUE_DETAIL: '/venues/:id',
  BOOKING_CONFIRM: '/bookings/:id/confirm',
  BOOKING_NEW_CONFIRM: '/bookings/new/confirm',
  MY_BOOKINGS: '/my-bookings',
  MY_BOOKING_DETAIL: '/my-bookings/:id',
  PROFILE: '/profile',
  ADMIN: '/admin',
  ADMIN_BOOKINGS: '/admin/bookings',
  ADMIN_BOOKING_DETAIL: '/admin/bookings/:id',
  ADMIN_VENUES: '/admin/venues',
  ADMIN_COURTS: '/admin/courts',
  ADMIN_VENUE_COURTS: '/admin/venues/:id/courts',
  ADMIN_COURT_SCHEDULE: '/admin/courts/:id/schedule',
  ADMIN_PROVIDERS: '/admin/providers',
  ADMIN_CATEGORIES: '/admin/categories',
  ADMIN_CALENDAR: '/admin/calendar',
  ADMIN_USERS: '/admin/users',
} as const;

export const buildVenueDetailRoute = (id: string): string => `/venues/${id}`;

export const buildMyBookingDetailRoute = (id: string): string => `/my-bookings/${id}`;

export const buildAdminBookingDetailRoute = (id: string): string => `/admin/bookings/${id}`;

export const buildAdminVenueCourtsRoute = (venueId: string): string => `/admin/venues/${venueId}/courts`;

export const buildAdminCourtScheduleRoute = (courtId: string): string => `/admin/courts/${courtId}/schedule`;

export const buildAdminCalendarRoute = (venueId?: string): string =>
  venueId ? `${ROUTES.ADMIN_CALENDAR}?venueId=${venueId}` : ROUTES.ADMIN_CALENDAR;
