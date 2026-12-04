import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { bookingsApi } from '../api/bookings.api';
import { categoriesApi } from '../api/categories.api';
import { providersApi } from '../api/providers.api';
import { usersApi } from '../api/users.api';
import type {
  Category,
  CategoryInput,
  MonthlyReport,
  Provider,
  ProviderInput,
  PublicUser,
  StatusReport,
  UpdateUserInput,
} from '../types';
import { useAuth } from './AuthContext';

export interface UpdateUserPayload extends UpdateUserInput {
  readonly id: string;
}

export interface AdminContextValue {
  readonly providers: readonly Provider[];
  readonly categories: readonly Category[];
  readonly users: readonly PublicUser[];
  readonly statusReport: readonly StatusReport[];
  readonly monthlyReport: readonly MonthlyReport[];
  readonly loading: boolean;
  readonly error: unknown;
  readonly upsertProvider: (data: ProviderInput) => Promise<void>;
  readonly removeProvider: (id: string) => Promise<void>;
  readonly upsertCategory: (data: CategoryInput) => Promise<void>;
  readonly removeCategory: (id: string) => Promise<void>;
  readonly updateUser: (data: UpdateUserPayload) => Promise<void>;
  readonly reload: () => Promise<void>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { readonly children: ReactNode }) {
  const { user } = useAuth();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [statusReport, setStatusReport] = useState<StatusReport[]>([]);
  const [monthlyReport, setMonthlyReport] = useState<MonthlyReport[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<unknown>(null);

  const reload = useCallback(async (): Promise<void> => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [providerResult, categoryResult] = await Promise.all([
        providersApi.list(),
        categoriesApi.list(),
      ]);
      setProviders(providerResult);
      setCategories(categoryResult);
      if (user.role === 'ADMIN' || user.role === 'STAFF') {
        const [userResult, status, monthly] = await Promise.all([
          user.role === 'ADMIN' ? usersApi.list() : Promise.resolve<PublicUser[]>([]),
          bookingsApi.statusReport(),
          bookingsApi.monthlyReport(new Date().getFullYear()),
        ]);
        setUsers(userResult);
        setStatusReport(status);
        setMonthlyReport(monthly);
      }
    } catch (nextError: unknown) {
      setError(nextError);
      throw nextError;
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    void Promise.resolve()
      .then(() => (active ? reload() : undefined))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [user, reload]);

  const value = useMemo<AdminContextValue>(
    () => ({
      providers: user ? providers : [],
      categories: user ? categories : [],
      users: user ? users : [],
      statusReport: user ? statusReport : [],
      monthlyReport: user ? monthlyReport : [],
      loading,
      error: user ? error : null,
      upsertProvider: async (data: ProviderInput): Promise<void> => {
        if (data.id) await providersApi.update(data.id, data);
        else await providersApi.create(data);
        await reload();
      },
      removeProvider: async (id: string): Promise<void> => {
        await providersApi.remove(id);
        await reload();
      },
      upsertCategory: async (data: CategoryInput): Promise<void> => {
        if (data.id) await categoriesApi.update(data.id, data);
        else {
          await categoriesApi.create({
            slug: data.name.toLowerCase().replaceAll(' ', '-'),
            ...data,
          });
        }
        await reload();
      },
      removeCategory: async (id: string): Promise<void> => {
        await categoriesApi.remove(id);
        await reload();
      },
      updateUser: async (data: UpdateUserPayload): Promise<void> => {
        const updated = await usersApi.update(data.id, data);
        setUsers((items) => items.map((item) => (item.id === data.id ? updated : item)));
      },
      reload,
    }),
    [user, providers, categories, users, statusReport, monthlyReport, loading, error, reload],
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAdmin = (): AdminContextValue => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider');
  }
  return context;
};
