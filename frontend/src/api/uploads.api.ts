import { api } from './client';

export const uploadsApi = {
  /** Uploads a JPEG / PNG / WebP (max 2 MB) and returns its path, e.g. /uploads/<id>.png. */
  image: (file: File): Promise<{ url: string }> => {
    const body = new FormData();
    body.append('file', file);
    return api
      .post<{ url: string }>('/uploads/images', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
};
