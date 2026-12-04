import type { AuthTokens, LoginRequest, PublicUser, RegisterRequest } from '../types';
import { api } from './client';

export const authApi = {
  register: (data: RegisterRequest): Promise<PublicUser> =>
    api.post<PublicUser>('/auth/register', data).then((r) => r.data),
  login: (data: LoginRequest): Promise<AuthTokens> =>
    api.post<AuthTokens>('/auth/login', data).then((r) => r.data),
  refresh: (refreshToken: string): Promise<AuthTokens> =>
    api.post<AuthTokens>('/auth/refresh', { refreshToken }).then((r) => r.data),
  logout: (refreshToken: string): Promise<void> =>
    api.post<void>('/auth/logout', { refreshToken }).then((r) => r.data),
  me: (): Promise<PublicUser> =>
    api.get<PublicUser>('/auth/me').then((r) => r.data),
};
