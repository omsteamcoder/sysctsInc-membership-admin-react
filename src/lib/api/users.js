// lib/api/users.js
import apiClient from '../api-client';

export const usersApi = {
  // Get all users
  getAll: async (params = {}) => {
    return await apiClient.get('/users', { params });
  },

  // Get single user by ID
  getById: async (id) => {
    return await apiClient.get(`/users/${id}`);
  },

  // Create new user
  create: async (userData) => {
    return await apiClient.post('/users', userData);
  },

  // Update user
  update: async (id, userData) => {
    return await apiClient.patch(`/users/${id}`, userData);
  },

  // Delete user
  delete: async (id) => {
    return await apiClient.delete(`/users/${id}`);
  },

  // Delete multiple users
  deleteMultiple: async (ids) => {
    return await apiClient.post('/users/batch-delete', { ids });
  },

  // Get user statistics
  getStats: async () => {
    return await apiClient.get('/users/stats');
  },

  // Get performance metrics
  getPerformanceMetrics: async () => {
    return await apiClient.get('/users/performance/metrics');
  }
};