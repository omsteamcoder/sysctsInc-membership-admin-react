// lib/api/dashboard.js
import apiClient from '../api-client';

export const dashboardApi = {
  // Get comprehensive dashboard statistics
  getStats: async () => {
    return await apiClient.get('/dashboard/stats');
  },

  // Get recent activities feed
  getRecentActivities: async () => {
    return await apiClient.get('/dashboard/recent-activities');
  },

  // Get application statistics
  getApplicationStats: async () => {
    return await apiClient.get('/dashboard/application-stats');
  },

  // Get system health information
  getSystemHealth: async () => {
    return await apiClient.get('/dashboard/system-health');
  },

  // Get all quick stats in one call
  getQuickStats: async () => {
    return await apiClient.get('/dashboard/quick-stats');
  },

  // Fallback method for basic dashboard stats
  getFallbackStats: async () => {
    try {
      const [
        blogs,
        careers,
        applications,
        centers,
        courses,
        users,
        studentProfiles
      ] = await Promise.all([
        apiClient.get('/blogs').then(res => res.length).catch(() => 0),
        apiClient.get('/careers').then(res => res.length).catch(() => 0),
        apiClient.get('/career-applications').then(res => res.length).catch(() => 0),
        apiClient.get('/centers').then(res => res.length).catch(() => 0),
        apiClient.get('/courses').then(res => res.length).catch(() => 0),
        apiClient.get('/users').then(res => res.length).catch(() => 0),
        apiClient.get('/profiles').then(res => res.length).catch(() => 0)
      ]);

      return {
        users,
        blogs,
        activeCareers: careers,
        applications,
        centers,
        courses,
        studentProfiles,
        pendingApplications: 0,
        recentApplications: 0,
        recentUsers: 0,
        lastUpdated: new Date().toISOString(),
        roles: {},
        blogsByCategory: [],
        applicationsPerCareer: [],
        studentsByClass: [],
        studentsByCourse: [],
        studentsByCity: [],
        studentsByHobbies: [],
        coursesByCategory: [],
        featuredCourses: 0,
        popularCourses: 0,
        centersByCity: [],
        totalCenterCapacity: 0,
        avgCenterCapacity: 0
      };
    } catch (error) {
      console.error('Error fetching fallback stats:', error);
      return {
        users: 0,
        blogs: 0,
        activeCareers: 0,
        applications: 0,
        centers: 0,
        courses: 0,
        studentProfiles: 0,
        pendingApplications: 0,
        recentApplications: 0,
        recentUsers: 0,
        lastUpdated: new Date().toISOString(),
        roles: {},
        blogsByCategory: [],
        applicationsPerCareer: [],
        studentsByClass: [],
        studentsByCourse: [],
        studentsByCity: [],
        studentsByHobbies: [],
        coursesByCategory: [],
        featuredCourses: 0,
        popularCourses: 0,
        centersByCity: [],
        totalCenterCapacity: 0,
        avgCenterCapacity: 0
      };
    }
  }
};
