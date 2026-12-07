import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { bookingsApi } from '../api/bookings.api';
import type {
  Booking,
  BookingView,
  HoldBookingInput,
  UpdateBookingInput,
} from '../types';
import { isManagementRole } from '../utils';
import { useAuth } from './AuthContext';

export interface BookingContextValue {
  readonly bookings: readonly BookingView[];
  readonly managementBookings: readonly BookingView[];
  readonly loading: boolean;
  readonly error: unknown;
  readonly holdBooking: (data: HoldBookingInput) => Promise<BookingView>;
  readonly submitHold: (id: string) => Promise<BookingView>;
  readonly updateBooking: (id: string, changes: UpdateBookingInput) => Promise<BookingView>;
  readonly removeBooking: (id: string) => Promise<void>;
  readonly reload: () => Promise<void>;
}

const BookingContext = createContext<BookingContextValue | null>(null);

const bookingView = (booking: Booking): BookingView => {
  const start = new Date(booking.startAt);
  const end = new Date(booking.endAt);
  const customerName = booking.user?.fullName || booking.user?.name || booking.user?.email || '';
  return {
    ...booking,
    venue: booking.court?.venue?.name || 'Venue',
    court: booking.court?.name || booking.courtId,
    date: booking.startAt ? booking.startAt.slice(0, 10) : '',
    from: start.getHours(),
    to: end.getHours(),
    total: Number(booking.totalPrice),
    reason: booking.rejectionReason || booking.cancellationReason || '',
    customer: booking.user
      ? {
          name: customerName,
          email: booking.user.email,
          phone: booking.user.phone,
        }
      : undefined,
  };
};

export function BookingProvider({ children }: { readonly children: ReactNode }) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingView[]>([]);
  const [managementBookings, setManagementBookings] = useState<BookingView[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<unknown>(null);

  const reload = useCallback(async (): Promise<void> => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const mine = await bookingsApi.list();
      setBookings(mine.map(bookingView));
      if (isManagementRole(user.role)) {
        setManagementBookings((await bookingsApi.listAll()).map(bookingView));
      } else {
        setManagementBookings([]);
      }
    } catch (nextError: unknown) {
      setError(nextError);
      throw nextError;
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    void Promise.resolve()
      .then(() => (active ? reload() : undefined))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [user, reload]);

  const value = useMemo<BookingContextValue>(
    () => ({
      bookings: user ? bookings : [],
      managementBookings: user ? managementBookings : [],
      loading,
      error: user ? error : null,
      holdBooking: async (data: HoldBookingInput): Promise<BookingView> => {
        const startAt = `${data.date}T${String(data.from).padStart(2, '0')}:00:00+07:00`;
        const endAt = `${data.date}T${String(data.to).padStart(2, '0')}:00:00+07:00`;
        const item = bookingView(
          await bookingsApi.hold({ courtId: data.courtId, startAt, endAt, note: data.note }),
        );
        setBookings((items) => [item, ...items]);
        setManagementBookings((items) => [item, ...items]);
        return item;
      },
      submitHold: async (id: string): Promise<BookingView> => {
        const item = bookingView(await bookingsApi.submitHold(id));
        setBookings((items) => items.map((booking) => (booking.id === id ? item : booking)));
        setManagementBookings((items) =>
          items.map((booking) => (booking.id === id ? item : booking)),
        );
        return item;
      },
      updateBooking: async (id: string, changes: UpdateBookingInput): Promise<BookingView> => {
        const updated =
          changes.status === 'CONFIRMED'
            ? await bookingsApi.confirm(id)
            : changes.status === 'REJECTED'
              ? await bookingsApi.reject(id, changes.reason)
              : changes.status === 'CANCELLED'
                ? await bookingsApi.cancel(id, changes.reason)
                : await bookingsApi.update(id, changes);
        const item = bookingView(updated);
        setBookings((items) => items.map((booking) => (booking.id === id ? item : booking)));
        setManagementBookings((items) =>
          items.map((booking) => (booking.id === id ? item : booking)),
        );
        return item;
      },
      removeBooking: async (id: string): Promise<void> => {
        await bookingsApi.remove(id);
        setBookings((items) => items.filter((booking) => booking.id !== id));
        setManagementBookings((items) => items.filter((booking) => booking.id !== id));
      },
      reload,
    }),
    [user, bookings, managementBookings, loading, error, reload],
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useBookings = (): BookingContextValue => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBookings must be used within BookingProvider');
  }
  return context;
};
