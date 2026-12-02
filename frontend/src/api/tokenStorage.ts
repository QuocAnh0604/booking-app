import type { AuthTokens } from './auth';

const ACCESS = 'accessToken';
const REFRESH = 'refreshToken';

export const tokenStorage = {
  access: () => localStorage.getItem(ACCESS),
  refresh: () => localStorage.getItem(REFRESH),
  set: (t: AuthTokens) => {
    localStorage.setItem(ACCESS, t.accessToken);
    localStorage.setItem(REFRESH, t.refreshToken);
  },
  clear: () => {
    localStorage.removeItem(ACCESS);
    localStorage.removeItem(REFRESH);
  },
};