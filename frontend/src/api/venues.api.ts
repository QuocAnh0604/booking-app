import type { PaginatedResponse, Venue, VenueFilters, VenueInput } from '../types';
import { api } from './client';

export const venuesApi = {
  list: (params?: VenueFilters): Promise<PaginatedResponse<Venue>> =>
    api.get<PaginatedResponse<Venue>>('/venues', { params }).then((r) => r.data),
  get: (id: string): Promise<Venue> =>
    api.get<Venue>(`/venues/${id}`).then((r) => r.data),
  create: (data: VenueInput): Promise<Venue> =>
    api.post<Venue>('/venues', data).then((r) => r.data),
  update: (id: string, data: Partial<VenueInput>): Promise<Venue> =>
    api.patch<Venue>(`/venues/${id}`, data).then((r) => r.data),
  activate: (id: string): Promise<Venue> =>
    api.patch<Venue>(`/venues/${id}/activate`).then((r) => r.data),
  deactivate: (id: string): Promise<Venue> =>
    api.patch<Venue>(`/venues/${id}/deactivate`).then((r) => r.data),
  remove: (id: string): Promise<Venue> =>
    api.delete<Venue>(`/venues/${id}`).then((r) => r.data),
};
