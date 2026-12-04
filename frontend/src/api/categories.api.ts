import type { Category, CategoryInput, MessageResponse } from '../types';
import { api } from './client';

export const categoriesApi = {
  list: (): Promise<Category[]> =>
    api.get<Category[]>('/categories').then((r) => r.data),
  get: (id: string): Promise<Category> =>
    api.get<Category>(`/categories/${id}`).then((r) => r.data),
  create: (data: CategoryInput): Promise<Category> =>
    api.post<Category>('/categories', data).then((r) => r.data),
  update: (id: string, data: Partial<CategoryInput>): Promise<Category> =>
    api.patch<Category>(`/categories/${id}`, data).then((r) => r.data),
  remove: (id: string): Promise<MessageResponse> =>
    api.delete<MessageResponse>(`/categories/${id}`).then((r) => r.data),
};
