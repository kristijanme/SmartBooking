import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({ baseURL: `${API_URL}/api` });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    const isAuthRequest = err.config?.url?.startsWith('/auth/');
    if (err.response?.status === 401 && !isAuthRequest) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const data = error?.response?.data;

  if (data?.message) return data.message;

  if (data?.errors) {
    const firstError = Object.values(data.errors).flat().find(Boolean);
    if (firstError) return firstError;
  }

  if (error?.message === 'Network Error') {
    return 'Could not reach the API. Check that the backend is running.';
  }

  return fallback;
};

// Auth
export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);

// Properties
export const getProperties = (params) => api.get('/properties', { params });
export const getProperty = (id) => api.get(`/properties/${id}`);
export const createProperty = (data) => api.post('/properties', data);
export const checkAvailability = (id, checkIn, checkOut) =>
  api.get(`/properties/${id}/availability`, { params: { checkIn, checkOut } });

// Reservations
export const getMyReservations = () => api.get('/reservations/my');
export const getAllReservations = () => api.get('/reservations');
export const createReservation = (data) => api.post('/reservations', data);
export const cancelReservation = (id) => api.patch(`/reservations/${id}/cancel`);
export const updateReservationStatus = (id, status) =>
  api.patch(`/reservations/${id}/status`, { status });

// Reviews
export const createReview = (data) => api.post('/reviews', data);

export default api;
