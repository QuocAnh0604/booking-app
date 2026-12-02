import { api } from './api';
import type { PublicUser, Role } from './auth';
export interface UpdateUserInput { fullName?: string; email?: string; role?: Role }
export const usersApi = {
    list: () => api.get<PublicUser[]>('/user').then((r) => r.data),
    get: (id: string) => api.get<PublicUser>(`/user/${id}`).then((r) => r.data),
    update: (id: string, data: UpdateUserInput) => api.patch<PublicUser>(`/user/${id}`, data).then((r) => r.data),
    remove: (id: string) => api.delete<PublicUser>(`/user/${id}`).then((r) => r.data),
};
