import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lokalify_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor - handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('lokalify_token');
      localStorage.removeItem('lokalify_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  sendOtp: (phone) => api.post('/auth/send-otp', { phone }),
  verifyOtp: (phone, otp, name) => api.post('/auth/verify-otp', { phone, otp, name }),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const categoryAPI = {
  getAll: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
};

export const providerAPI = {
  getAll: (params) => api.get('/providers', { params }),
  getById: (id) => api.get(`/providers/${id}`),
  getMyProfile: () => api.get('/providers/me'),
  register: (data) => api.post('/providers/register', data),
  update: (data) => api.put('/providers/me', data),
  uploadDocument: (file) => {
    const form = new FormData();
    form.append('document', file);
    return api.post('/providers/upload-document', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  toggleFavorite: (id) => api.post(`/providers/${id}/favorite`),
  getReviews: (id, params) => api.get(`/providers/${id}/reviews`, { params }),
  getServices: (providerId) => api.get(`/providers/${providerId}/services`),
};

export const bookingAPI = {
  create: (data) => api.post('/bookings', data),
  getMy: () => api.get('/bookings/my'),
  updateStatus: (id, status) => api.patch(`/bookings/${id}/status`, { status }),
};

export const reviewAPI = {
  create: (data) => api.post('/reviews', data),
};

export const serviceAPI = {
  create: (data) => api.post('/services', data),
  delete: (id) => api.delete(`/services/${id}`),
};

export const userAPI = {
  getFavorites: () => api.get('/user/favorites'),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUser: (id) => api.patch(`/admin/users/${id}/toggle`),
  verifyProvider: (id, action) => api.patch(`/admin/providers/${id}/verify`, { action }),
};

export default api;
