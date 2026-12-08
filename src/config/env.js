// En producción el frontend hace de proxy de /api y /auth hacia el backend
// (vercel.json), así que si VITE_API_BASE no está definido se usa el mismo origen.
// No lanzamos error: hacerlo deja la página en blanco antes de renderizar nada.
if (!import.meta.env.VITE_API_BASE) {
  console.warn('[Config] VITE_API_BASE not set: using same-origin requests (/api, /auth).');
}

export const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');
export const FRONTEND_URL = import.meta.env.VITE_FRONTEND_URL || window.location.origin;
