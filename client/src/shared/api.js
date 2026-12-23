import axios from 'axios';

// Every request carries the saved login token
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});
export const errMsg = (e) => e.response?.data?.message || 'Something went wrong. Check your connection and try again.';
export default api;
