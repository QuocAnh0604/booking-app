import axios, { type InternalAxiosRequestConfig } from 'axios';
interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

let refreshPromise: Promise<void> | null = null;

function refreshAccessToken(): Promise<void> {
  if (!refreshPromise) {
    const pending = axios
      .post(`${api.defaults.baseURL}/auth/refresh`, undefined, {
        withCredentials: true,
        headers: { 'Content-Type': 'application/json' },
      })
      .then(() => undefined)
      .finally(() => {
        refreshPromise = null;
      });
    refreshPromise = pending;
  }

  return refreshPromise;
}

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error);
    }

    const original = error.config as RetryableRequestConfig | undefined;
    const isRefreshRequest = original?.url?.includes('/auth/refresh');
    const isLoginRequest = original?.url?.includes('/auth/login');
    const isRegisterRequest = original?.url?.includes('/auth/register');

    if (
      error.response?.status !== 401 ||
      !original ||
      original._retry ||
      isRefreshRequest ||
      isLoginRequest ||
      isRegisterRequest
    ) {
      return Promise.reject(error);
    }

    original._retry = true;

    await refreshAccessToken();
    return api(original);
  },
);
