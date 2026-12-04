import axios, { type InternalAxiosRequestConfig } from 'axios';
import type { AuthTokens } from '../types';
import { tokenStorage } from './tokenStorage';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api',
  headers: { 'Content-Type': 'application/json' },
});

let refreshPromise: Promise<string> | null = null;

function refreshAccessToken(): Promise<string> {
  const refreshToken = tokenStorage.refresh();
  if (!refreshToken) {
    return Promise.reject(new Error('Missing refresh token'));
  }

  if (!refreshPromise) {
    refreshPromise = axios
      .post<AuthTokens>(
        `${api.defaults.baseURL}/auth/refresh`,
        { refreshToken },
        { headers: { 'Content-Type': 'application/json' } },
      )
      .then(({ data }) => {
        tokenStorage.set(data);
        return data.accessToken;
      })
      .catch((error: unknown) => {
        tokenStorage.clear();
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

api.interceptors.request.use((config) => {
  const token = tokenStorage.access();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error);
    }

    const original = error.config as RetryableRequestConfig | undefined;
    const isRefreshRequest = original?.url?.includes('/auth/refresh');

    if (error.response?.status !== 401 || !original || original._retry || isRefreshRequest) {
      return Promise.reject(error);
    }

    original._retry = true;

    const accessToken = await refreshAccessToken();
    original.headers = original.headers ?? {};
    original.headers.Authorization = `Bearer ${accessToken}`;
    return api(original);
  },
);
