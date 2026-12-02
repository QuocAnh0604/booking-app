import { api } from './api';

export type CourtStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';
export interface Court { id: string; venueId: string; categoryId: string; name: string; description: string | null; basePrice: number; capacity: number; status: CourtStatus; createdAt: string; updatedAt: string }
export interface CourtInput { venueId: string; categoryId: string; name: string; description?: string; basePrice?: number; capacity?: number }
export interface CourtFilters { page?: number; limit?: number; venueId?: string; categoryId?: string; search?: string; status?: CourtStatus }
export interface BusyBooking { id: string; startAt: string; endAt: string; status: string }
export interface Availability { courtId: string; date: string; openTime: string; closeTime: string; busy: BusyBooking[] }

export const courtsApi = {
    list: (params?: CourtFilters) => api.get<{ items: Court[]; total: number; page: number; limit: number }>('/courts', { params }).then((r) => r.data),
    get: (id: string) => api.get<Court>(`/courts/${id}`).then((r) => r.data),
    create: (data: CourtInput) => api.post<Court>('/courts', data).then((r) => r.data),
    update: (id: string, data: Partial<CourtInput>) => api.patch<Court>(`/courts/${id}`, data).then((r) => r.data),
    activate: (id: string) => api.patch<Court>(`/courts/${id}/activate`).then((r) => r.data),
    maintenance: (id: string) => api.patch<Court>(`/courts/${id}/maintenance`).then((r) => r.data),
    remove: (id: string) => api.delete<Court>(`/courts/${id}`).then((r) => r.data),
    availability: (id: string, date: string) => api.get<Availability>(`/courts/${id}/availability`, { params: { date } }).then((r) => r.data),
};
