import type { LoginRequest, PublicUser, RegisterRequest } from '../types';
import { api } from './client';

export const authApi = {
  register: (data: RegisterRequest): Promise<PublicUser> =>
    api.post<PublicUser>('/auth/register', data).then((r) => r.data),
  login: (data: LoginRequest): Promise<void> =>
    api.post('/auth/login', data).then(() => undefined),
  refresh: (): Promise<void> =>
    api.post('/auth/refresh').then(() => undefined),
  logout: (): Promise<void> =>
    api.post('/auth/logout').then(() => undefined),
  me: (): Promise<PublicUser> =>
    api.get<PublicUser>('/auth/me').then((r) => r.data),
};
