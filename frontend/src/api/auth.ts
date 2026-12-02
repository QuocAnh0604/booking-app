import { api } from './api';

export type Role = 'CUSTOMER' | 'STAFF' | 'ADMIN';
export interface PublicUser { id: string; fullName: string; email: string; role: Role; createdAt: string; updatedAt: string }
export interface AuthTokens { accessToken: string; refreshToken: string }
export interface LoginRequest { email: string; password: string }
export interface RegisterRequest extends LoginRequest { fullName: string; confirmPassword: string }

export const authApi = {
    register: (data: RegisterRequest) => api.post<PublicUser>('/auth/register', data).then((r) => r.data),
    login: (data: LoginRequest) => api.post<AuthTokens>('/auth/login', data).then((r) => r.data),
    refresh: (refreshToken: string) => api.post<AuthTokens>('/auth/refresh', { refreshToken }).then((r) => r.data),
    logout: (refreshToken: string) => api.post<void>('/auth/logout', { refreshToken }).then((r) => r.data),
    me: () => api.get<PublicUser>('/auth/me').then((r) => r.data),
};
