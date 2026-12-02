import axios from 'axios';
import { tokenStorage } from './tokenStorage';

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api',
    headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
    const token = tokenStorage.access();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

