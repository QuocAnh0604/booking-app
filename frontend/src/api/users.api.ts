import type { PublicUser, UpdateUserInput } from '../types';
import { api } from './client';

export const usersApi = {
  list: (): Promise<PublicUser[]> =>
    api.get<PublicUser[]>('/user').then((r) => r.data),
  get: (id: string): Promise<PublicUser> =>
    api.get<PublicUser>(`/user/${id}`).then((r) => r.data),
  update: (id: string, data: UpdateUserInput): Promise<PublicUser> =>
    api.patch<PublicUser>(`/user/${id}`, data).then((r) => r.data),
  remove: (id: string): Promise<PublicUser> =>
    api.delete<PublicUser>(`/user/${id}`).then((r) => r.data),
};
