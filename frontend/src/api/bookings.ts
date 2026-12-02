import { api } from './api';

export type BookingStatus = 'HELD' | 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'CANCELLED' | 'EXPIRED';
export interface Booking { id: string; userId: string; courtId: string; startAt: string; endAt: string; quantity: number; unitPrice: string; totalPrice: string; expiresAt: string | null; status: BookingStatus; note: string | null; cancellationFee: string | null; cancelledAt: string | null; confirmedAt: string | null; rejectedAt: string | null; rejectionReason: string | null; createdAt: string; updatedAt: string }
export interface BookingInput { courtId: string; startAt: string; endAt: string; quantity?: number; note?: string }
export interface UpdateBookingInput extends Partial<BookingInput> { status?: BookingStatus; confirmedAt?: string | null; cancelledAt?: string | null }
export interface BookingPriceQuote { basePrice: number; hours: number; unitPrice: number; totalPrice: number; appliedRules: string[] }
export interface StatusReport { status: BookingStatus; count: number }

export const bookingsApi = {
    hold: (data: BookingInput) => api.post<Booking>('/bookings/hold', data).then((r) => r.data),
    create: (data: BookingInput) => api.post<Booking>('/bookings', data).then((r) => r.data),
    list: () => api.get<Booking[]>('/bookings').then((r) => r.data),
    get: (id: string) => api.get<Booking>(`/bookings/${id}`).then((r) => r.data),
    update: (id: string, data: UpdateBookingInput) => api.patch<Booking>(`/bookings/${id}`, data).then((r) => r.data),
    confirm: (id: string) => api.patch<Booking>(`/bookings/${id}/confirm`).then((r) => r.data),
    reject: (id: string) => api.patch<Booking>(`/bookings/${id}/reject`).then((r) => r.data),
    cancel: (id: string) => api.patch<Booking>(`/bookings/${id}/cancel`).then((r) => r.data),
    remove: (id: string) => api.delete<{ message: string }>(`/bookings/${id}`).then((r) => r.data),
    statusReport: () => api.get<StatusReport[]>('/bookings/reports/status').then((r) => r.data),
    monthlyReport: (year?: number) => api.get<{ month: string; count: number }[]>('/bookings/reports/monthly', { params: { year } }).then((r) => r.data),
    quote: (courtId: string, startAt: string, endAt: string) => api.get<BookingPriceQuote>(`/courts/${courtId}/price`, { params: { startAt, endAt } }).then((r) => r.data),
};
