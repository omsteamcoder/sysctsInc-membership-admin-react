// lib/api/blogs.js
import apiClient from '../api-client';

export const blogsApi = {
  // Get all blogs
  getAll: async (params = {}) => {
    return await apiClient.get('/blogs', { params });
  },

  // Get single blog by slug
  getBySlug: async (slug) => {
    return await apiClient.get(`/blogs/${slug}`);
  },

  // Create new blog
  create: async (blogData, imageFile, onProgress = null) => {
    const formData = new FormData();
    
    // Append all blog data
    Object.keys(blogData).forEach(key => {
      if (blogData[key] !== null && blogData[key] !== undefined) {
        if (key === 'metaKeywords' && Array.isArray(blogData[key])) {
          formData.append(key, JSON.stringify(blogData[key]));
        } else {
          formData.append(key, blogData[key]);
        }
      }
    });

    // Append image file if exists
    if (imageFile) {
      formData.append('image', imageFile);
    }

    if (onProgress) {
      return await apiClient.upload('/blogs', formData, onProgress);
    } else {
      return await apiClient.post('/blogs', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    }
  },

  // Update blog
  update: async (slug, blogData, imageFile, onProgress = null) => {
    const formData = new FormData();
    
    Object.keys(blogData).forEach(key => {
      if (blogData[key] !== null && blogData[key] !== undefined) {
        if (key === 'metaKeywords' && Array.isArray(blogData[key])) {
          formData.append(key, JSON.stringify(blogData[key]));
        } else {
          formData.append(key, blogData[key]);
        }
      }
    });

    if (imageFile) {
      formData.append('image', imageFile);
    }

    if (onProgress) {
      return await apiClient.upload(`/blogs/${slug}`, formData, onProgress);
    } else {
      return await apiClient.put(`/blogs/${slug}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    }
  },

  // Delete blog
  delete: async (slug) => {
    return await apiClient.delete(`/blogs/${slug}`);
  },

  // Delete multiple blogs
  deleteMultiple: async (slugs) => {
    return await apiClient.post('/blogs/batch-delete', { slugs });
  },

  // Cleanup orphaned images
  cleanupOrphanedImages: async () => {
    return await apiClient.post('/blogs/cleanup/orphaned-images');
  },

  // Get blog statistics
  getStats: async () => {
    return await apiClient.get('/blogs/stats');
  },
};

