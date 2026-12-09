import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { authApi } from '../api/auth.api';
import type { PublicUser } from '../types';

export interface AuthContextValue {
  readonly user: PublicUser | null;
  readonly initializing: boolean;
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

export function AuthProvider({ children }: { readonly children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    authApi
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setInitializing(false));
  }, []);

  const login = async (email: string, password: string): Promise<PublicUser> => {
    await authApi.login({ email, password });
    const currentUser = await authApi.me();
    setUser(currentUser);
    return currentUser;
  };

  const setCurrentUser = (currentUser: PublicUser): void => {
    setUser(currentUser);
  };

  const logout = async (): Promise<void> => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, initializing, login, logout, setCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
}
