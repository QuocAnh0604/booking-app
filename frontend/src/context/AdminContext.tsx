import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { categoriesApi } from '../api/categories.api';
import { providersApi } from '../api/providers.api';
import { usersApi } from '../api/users.api';
import type {
  Category,
  CategoryInput,
  Provider,
  ProviderInput,
  PublicUser,
  UpdateUserInput,
} from '../types';
import { useAuth } from './AuthContext';
import { toSlug } from '../utils';

export interface UpdateUserPayload extends UpdateUserInput {
  readonly id: string;
}

export interface AdminContextValue {
  readonly providers: readonly Provider[];
  readonly categories: readonly Category[];
  readonly users: readonly PublicUser[];
  readonly loading: boolean;
  readonly error: unknown;
  readonly upsertProvider: (data: ProviderInput) => Promise<void>;
  readonly removeProvider: (id: string) => Promise<void>;
  readonly setProviderActive: (id: string, active: boolean) => Promise<void>;
  readonly upsertCategory: (data: CategoryInput) => Promise<void>;
  readonly removeCategory: (id: string) => Promise<void>;
  readonly updateUser: (data: UpdateUserPayload) => Promise<void>;
  readonly removeUser: (id: string) => Promise<void>;
  readonly reload: () => Promise<void>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { readonly children: ReactNode }) {
  const { user } = useAuth();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<PublicUser[]>([]);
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
      if (user.role === 'ADMIN') setUsers(await usersApi.list());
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
      loading,
      error: user ? error : null,
      upsertProvider: async ({ id, ...data }: ProviderInput): Promise<void> => {
        if (id) await providersApi.update(id, data);
        else await providersApi.create(data);
        await reload();
      },
      removeProvider: async (id: string): Promise<void> => {
        await providersApi.remove(id);
        await reload();
      },
      setProviderActive: async (id: string, active: boolean): Promise<void> => {
        await (active ? providersApi.activate(id) : providersApi.deactivate(id));
        await reload();
      },
      upsertCategory: async ({ id, ...data }: CategoryInput): Promise<void> => {
        if (id) await categoriesApi.update(id, data);
        else await categoriesApi.create({ ...data, slug: data.slug || toSlug(data.name) });
        await reload();
      },
      removeCategory: async (id: string): Promise<void> => {
        await categoriesApi.remove(id);
        await reload();
      },
      updateUser: async ({ id, ...data }: UpdateUserPayload): Promise<void> => {
        const updated = await usersApi.update(id, data);
        setUsers((items) => items.map((item) => (item.id === id ? updated : item)));
      },
      removeUser: async (id: string): Promise<void> => {
        await usersApi.remove(id);
        setUsers((items) => items.filter((item) => item.id !== id));
      },
      reload,
    }),
    [user, providers, categories, users, loading, error, reload],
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
