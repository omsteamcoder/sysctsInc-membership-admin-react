import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_IMG_URL ;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Request interceptor for adding auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

// Users API
export const usersApi = {
  getAll: (params) => apiClient.get('/users', { params }),
  getById: (id) => apiClient.get(`/users/${id}`),
  create: (data) => apiClient.post('/users', data),
  update: (id, data) => apiClient.patch(`/users/${id}`, data),
  delete: (id) => apiClient.delete(`/users/${id}`),
  assignRole: (id, roleId) => 
    apiClient.patch(`/users/${id}/role`, { role_id: roleId }),
  enableUser: (id, temporaryPassword) => 
    apiClient.patch(`/users/${id}/enable`, { temporaryPassword }),
  disableUser: (id) => apiClient.patch(`/users/${id}/disable`),
  getMetrics: () => apiClient.get('/users/performance/metrics'),
};

// Profiles API
export const profilesApi = {
  getOwn: () => apiClient.get('/profile'),
  getById: (id) => apiClient.get(`/profile/${id}`),
  getAllWithProfiles: () => apiClient.get('/profile/all-with-profiles'),
  createOrUpdateOwn: (data) => apiClient.post('/profile', data),
  updateOwn: (data) => apiClient.patch('/profile', data),
  deleteOwn: () => apiClient.delete('/profile'),
  createOrUpdateById: (id, data) => apiClient.post(`/profile/${id}`, data),
  updateById: (id, data) => apiClient.patch(`/profile/${id}`, data),
  deleteById: (id) => apiClient.delete(`/profile/${id}`),
};

// Roles API
export const rolesApi = {
  getAll: (params) => apiClient.get('/roles', { params }),
  getById: (id) => apiClient.get(`/roles/${id}`),
  create: (data) => apiClient.post('/roles', data),
  update: (id, data) => apiClient.patch(`/roles/${id}`, data),
  delete: (id) => apiClient.delete(`/roles/${id}`),
};

export default apiClient;