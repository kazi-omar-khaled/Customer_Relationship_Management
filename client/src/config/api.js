/** Backend origin — set VITE_API_URL for production (e.g. Render). Empty = same-origin / Vite proxy. */
export const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export const API_BASE_URL = API_ORIGIN ? `${API_ORIGIN}/api` : '/api';

export const SOCKET_URL = API_ORIGIN || undefined;
