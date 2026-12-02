import { api } from './api';

export type VenueStatus = 'ACTIVE' | 'INACTIVE';
export interface Venue { id: string; providerId: string; name: string; address: string; openTime: string; closeTime: string; phoneNumber: string | null; description: string | null; imageUrl: string | null; status: VenueStatus; createdAt: string; updatedAt: string }
export interface VenueInput { providerId: string; name: string; address: string; openTime?: string; closeTime?: string; phoneNumber?: string; description?: string; imageUrl?: string }
export interface VenueFilters { page?: number; limit?: number; providerId?: string; search?: string }
export interface Paginated<T> { items: T[]; total: number; page: number; limit: number }

export const venuesApi = {
    list: (params?: VenueFilters) => api.get<Paginated<Venue>>('/venues', { params }).then((r) => r.data),
    get: (id: string) => api.get<Venue>(`/venues/${id}`).then((r) => r.data),
    create: (data: VenueInput) => api.post<Venue>('/venues', data).then((r) => r.data),
    update: (id: string, data: Partial<VenueInput>) => api.patch<Venue>(`/venues/${id}`, data).then((r) => r.data),
    activate: (id: string) => api.patch<Venue>(`/venues/${id}/activate`).then((r) => r.data),
    remove: (id: string) => api.delete<Venue>(`/venues/${id}`).then((r) => r.data),
};
