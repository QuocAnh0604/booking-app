import { createContext, useContext, useState, type ReactNode } from 'react';
import { authApi } from '../api/auth.api';
import { tokenStorage } from '../api/tokenStorage';
import type { PublicUser } from '../types';

export interface AuthContextValue {
  readonly user: PublicUser | null;
  readonly login: (email: string, password: string) => Promise<PublicUser>;
  readonly logout: () => Promise<void>;
  readonly setCurrentUser: (user: PublicUser) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

function readStoredUser(): PublicUser | null {
  try {
    const raw = localStorage.getItem('user');
    return raw ? (JSON.parse(raw) as PublicUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { readonly children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(readStoredUser);

  const login = async (email: string, password: string): Promise<PublicUser> => {
    const tokens = await authApi.login({ email, password });
    tokenStorage.set(tokens);
    const currentUser = await authApi.me();
    localStorage.setItem('user', JSON.stringify(currentUser));
    setUser(currentUser);
    return currentUser;
  };

  const setCurrentUser = (currentUser: PublicUser): void => {
    localStorage.setItem('user', JSON.stringify(currentUser));
    setUser(currentUser);
  };

  const logout = async (): Promise<void> => {
    const refreshToken = tokenStorage.refresh();
    try {
      if (refreshToken) await authApi.logout(refreshToken);
    } finally {
      tokenStorage.clear();
      localStorage.removeItem('user');
      setUser(null);
    }
  };

  return <AuthContext.Provider value={{ user, login, logout, setCurrentUser }}>{children}</AuthContext.Provider>;
}
