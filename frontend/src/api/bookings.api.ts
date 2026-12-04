import type {
  Booking,
  BookingInput,
  BookingPriceQuote,
  MessageResponse,
  MonthlyReport,
  StatusReport,
  UpdateBookingInput,
} from '../types';
import { api } from './client';

export const bookingsApi = {
  hold: (data: BookingInput): Promise<Booking> =>
    api.post<Booking>('/bookings/hold', data).then((r) => r.data),
  submitHold: (id: string): Promise<Booking> =>
    api.patch<Booking>(`/bookings/${id}/submit-hold`).then((r) => r.data),
  create: (data: BookingInput): Promise<Booking> =>
    api.post<Booking>('/bookings', data).then((r) => r.data),
  list: (): Promise<Booking[]> =>
    api.get<Booking[]>('/bookings').then((r) => r.data),
  listAll: (): Promise<Booking[]> =>
    api.get<Booking[]>('/bookings/management').then((r) => r.data),
  get: (id: string): Promise<Booking> =>
    api.get<Booking>(`/bookings/${id}`).then((r) => r.data),
  update: (id: string, data: UpdateBookingInput): Promise<Booking> =>
    api.patch<Booking>(`/bookings/${id}`, data).then((r) => r.data),
  confirm: (id: string): Promise<Booking> =>
    api.patch<Booking>(`/bookings/${id}/confirm`).then((r) => r.data),
  reject: (id: string): Promise<Booking> =>
    api.patch<Booking>(`/bookings/${id}/reject`).then((r) => r.data),
  cancel: (id: string): Promise<Booking> =>
    api.patch<Booking>(`/bookings/${id}/cancel`).then((r) => r.data),
  remove: (id: string): Promise<MessageResponse> =>
    api.delete<MessageResponse>(`/bookings/${id}`).then((r) => r.data),
  statusReport: (): Promise<StatusReport[]> =>
    api.get<StatusReport[]>('/bookings/reports/status').then((r) => r.data),
  monthlyReport: (year?: number): Promise<MonthlyReport[]> =>
    api.get<MonthlyReport[]>('/bookings/reports/monthly', { params: { year } }).then((r) => r.data),
  quote: (courtId: string, startAt: string, endAt: string): Promise<BookingPriceQuote> =>
    api.get<BookingPriceQuote>(`/courts/${courtId}/price`, { params: { startAt, endAt } }).then((r) => r.data),
};
