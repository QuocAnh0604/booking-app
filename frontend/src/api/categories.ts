import { api } from './api';
export interface Category { id: string; slug: string; name: string; description: string | null; createdAt: string; updatedAt: string }
export interface CategoryInput { slug: string; name: string; description?: string }
export const categoriesApi = {
    list: () => api.get<Category[]>('/categories').then((r) => r.data),
    get: (id: string) => api.get<Category>(`/categories/${id}`).then((r) => r.data),
    create: (data: CategoryInput) => api.post<Category>('/categories', data).then((r) => r.data),
    update: (id: string, data: Partial<CategoryInput>) => api.patch<Category>(`/categories/${id}`, data).then((r) => r.data),
    remove: (id: string) => api.delete<{ message: string }>(`/categories/${id}`).then((r) => r.data),
};
