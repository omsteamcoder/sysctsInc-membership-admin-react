// lib/api/studentProfiles.js
import apiClient from '../api-client';

export const profilesApi = {
  // Get own profile (for students)
  getOwn: async () => {
    return await apiClient.get('/profile');
  },

  // Get profile by student ID (for admins)
  getByStudentId: async (studentId) => {
    return await apiClient.get(`/profile/${studentId}`);
  },

  // Create or update own profile
  createOrUpdateOwn: async (profileData) => {
    return await apiClient.post('/profile', profileData);
  },

  // Update own profile
  updateOwn: async (profileData) => {
    return await apiClient.patch('/profile', profileData);
  },

  // Create or update profile by student ID (admin)
  createOrUpdateById: async (studentId, profileData) => {
    return await apiClient.post(`/profile/${studentId}`, profileData);
  },

  // Update profile by student ID (admin)
  updateById: async (studentId, profileData) => {
    return await apiClient.patch(`/profile/${studentId}`, profileData);
  },

  // Delete profile
  delete: async (studentId) => {
    return await apiClient.delete(`/profile/${studentId}`);
  },

  allWithProfiles: async () => {
    return await apiClient.get('/profile/all-with-profiles');
  },
  // Delete own profile
  deleteOwn: async () => {
    return await apiClient.delete('/profile');
  }
};