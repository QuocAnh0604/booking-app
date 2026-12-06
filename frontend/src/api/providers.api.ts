import type { Provider, ProviderInput } from '../types';
import { api } from './client';

export const providersApi = {
  list: (): Promise<Provider[]> =>
    api.get<Provider[]>('/providers').then((r) => r.data),
  get: (id: string): Promise<Provider> =>
    api.get<Provider>(`/providers/${id}`).then((r) => r.data),
  create: (data: ProviderInput): Promise<Provider> =>
    api.post<Provider>('/providers', data).then((r) => r.data),
  update: (id: string, data: Partial<ProviderInput>): Promise<Provider> =>
    api.patch<Provider>(`/providers/${id}`, data).then((r) => r.data),
  activate: (id: string): Promise<Provider> =>
    api.patch<Provider>(`/providers/${id}/activate`).then((r) => r.data),
  deactivate: (id: string): Promise<Provider> =>
    api.patch<Provider>(`/providers/${id}/deactivate`).then((r) => r.data),
  remove: (id: string): Promise<Provider> =>
    api.delete<Provider>(`/providers/${id}`).then((r) => r.data),
};
