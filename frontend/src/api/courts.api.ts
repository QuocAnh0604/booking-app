import type { Availability, Court, CourtFilters, CourtInput, PaginatedResponse } from '../types';
import { api } from './client';

export const courtsApi = {
  list: (params?: CourtFilters): Promise<PaginatedResponse<Court>> =>
    api.get<PaginatedResponse<Court>>('/courts', { params }).then((r) => r.data),
  get: (id: string): Promise<Court> =>
    api.get<Court>(`/courts/${id}`).then((r) => r.data),
  create: (data: CourtInput): Promise<Court> =>
    api.post<Court>('/courts', data).then((r) => r.data),
  update: (id: string, data: Partial<CourtInput>): Promise<Court> =>
    api.patch<Court>(`/courts/${id}`, data).then((r) => r.data),
  activate: (id: string): Promise<Court> =>
    api.patch<Court>(`/courts/${id}/activate`).then((r) => r.data),
  maintenance: (id: string): Promise<Court> =>
    api.patch<Court>(`/courts/${id}/maintenance`).then((r) => r.data),
  remove: (id: string): Promise<Court> =>
    api.delete<Court>(`/courts/${id}`).then((r) => r.data),
  availability: (id: string, date: string): Promise<Availability> =>
    api.get<Availability>(`/courts/${id}/availability`, { params: { date } }).then((r) => r.data),
  deactivate: (id: string): Promise<Court> =>
    api.patch<Court>(`/courts/${id}/deactivate`).then((r) => r.data),
};
