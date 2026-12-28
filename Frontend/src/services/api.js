import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('rentspace_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;


api.interceptors.response.use(
  (response) => response,
  (error) => {
    // A 401 means the stored session is no longer accepted by the backend.
    if (error.response?.status === 401) {
      localStorage.removeItem('rentspace_token');
    }
    return Promise.reject(error);
  }
);
