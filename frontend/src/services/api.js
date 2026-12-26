import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
export const token = {
  get: () => localStorage.getItem('token') || sessionStorage.getItem('token'),
  set: (t, keep) => (keep ? localStorage : sessionStorage).setItem('token', t),
  clear: () => { localStorage.removeItem('token'); sessionStorage.removeItem('token'); },
};
api.interceptors.request.use((c) => { if (token.get()) c.headers.Authorization = `Bearer ${token.get()}`; return c; });
api.interceptors.response.use(null, (e) => {
  if (e.response?.status === 401 && token.get()) { token.clear(); location.assign('/login'); }
  return Promise.reject(e);
});
export const message = (e) => e.response?.data?.message || 'Cannot reach the server. Try again.';
export default api;
