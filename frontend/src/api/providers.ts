import { api } from './api';
export interface Provider { id: string; name: string; address: string; phoneNumber: string | null; description: string | null; imageUrl: string | null; createdAt: string; updatedAt: string }
export interface ProviderInput { name: string; address: string; phoneNumber?: string; description?: string; imageUrl?: string }
export const providersApi = {
    list: () => api.get<Provider[]>('/providers').then((r) => r.data),
    get: (id: string) => api.get<Provider>(`/providers/${id}`).then((r) => r.data),
    create: (data: ProviderInput) => api.post<Provider>('/providers', data).then((r) => r.data),
    update: (id: string, data: Partial<ProviderInput>) => api.patch<Provider>(`/providers/${id}`, data).then((r) => r.data),
    remove: (id: string) => api.delete<Provider>(`/providers/${id}`).then((r) => r.data),
};
