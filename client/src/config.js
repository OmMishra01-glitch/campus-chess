export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? 'https://campus-chess-zd4j.onrender.com' : '')
).replace(/\/+$/, '');

export const SOCKET_BASE_URL = (
  import.meta.env.VITE_SOCKET_URL ||
  API_BASE_URL ||
  undefined
);
