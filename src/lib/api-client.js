import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL; // your backend URL

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // increased timeout for large requests
});

// Request interceptor for auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("admin_sysctsInc_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor for global error handling
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("admin_sysctsInc_token");
      window.location.href = "/login";
    }
    return Promise.reject(error.response?.data || error.message);
  },
);

// -------------------- USERS API --------------------
export const usersApi = {
  // ===== ACTIVE USERS =====
  getAll: (params) => apiClient.get("/users", { params }),
  getById: (id) => apiClient.get(`/users/${id}`),

  create: (data) => apiClient.post("/users", data),
  update: (id, data) => apiClient.patch(`/users/${id}`, data),

  // ===== SOFT DELETE (default delete) =====
  softDelete: (id) => apiClient.delete(`/users/${id}`),

  // ===== RESTORE =====
  restore: (id) => apiClient.patch(`/users/${id}/restore`),

  // ===== HARD DELETE (danger zone) =====
  hardDelete: (id) => apiClient.delete(`/users/${id}/hard`),

  // ===== RECYCLE BIN =====
  getDeleted: () => apiClient.get("/users/deleted"),

  // ===== ROLE & ACCESS =====
  assignRole: (id, roleId) =>
    apiClient.patch(`/users/${id}/role`, { role_id: roleId }),

  enableUser: (id, temporaryPassword) =>
    apiClient.patch(`/users/${id}/enable`, { temporaryPassword }),

  disableUser: (id) => apiClient.patch(`/users/${id}/disable`),

  setLegacyFlag: (id, flag = true) =>
    apiClient.patch(`/users/${id}/legacy-flag`, {
      legacy_user_flag: flag,
    }),


    
  // ===== LEGACY SUPPORT =====
  sendLegacyLogin: (id) => apiClient.post(`/users/${id}/send-legacy-login`),

  bulkValidate: (formData) =>
    apiClient.post("/users/bulk-validate", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  bulkOnboard: (formData, mode = "safe") =>
    apiClient.post(`/users/bulk-onboard?mode=${mode}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  // ===== METRICS =====
  getMetrics: () => apiClient.get("/users/performance/metrics"),
};

// -------------------- PROFILES API --------------------
export const profilesApi = {
  getOwn: () => apiClient.get("/profile"),
  getById: (id) => apiClient.get(`/profile/${id}`),
  getAllWithProfiles: () => apiClient.get("/profile/all-with-profiles"),
  createOrUpdateOwn: (data) => apiClient.post("/profile", data),
  updateOwn: (data) => apiClient.patch("/profile", data),
  deleteOwn: () => apiClient.delete("/profile"),
  createOrUpdateById: (id, data) => apiClient.post(`/profile/${id}`, data),
  updateById: (id, data) => apiClient.patch(`/profile/${id}`, data),

  // -------------------- KYC API --------------------

// ✅ Get pending KYC users
// -------------------- KYC API --------------------

getKycPending: () => apiClient.get("/kyc/pending"),

submitKyc: () => apiClient.post("/kyc/submit"),

getKycApproved: () => apiClient.get("/kyc/approved"),

getKycRejected: () => apiClient.get("/kyc/rejected"),

// ✅ FIXED
approveKyc: (userId) =>
  apiClient.patch(`/kyc/approve/${userId}`),

rejectKyc: (userId, reason) =>
  apiClient.patch(`/kyc/reject/${userId}`, { reason }),





  // ♻️ Recycle bin
  getDeleted: () => apiClient.get("/profile/deleted"),

  // 🗑 Soft delete
  softDelete: (id) => apiClient.delete(`/profile/${id}`),

  // ♻️ Restore
  restore: (id) => apiClient.patch(`/profile/${id}/restore`),

  // 💥 Hard delete
  hardDelete: (id) => apiClient.delete(`/profile/${id}/hard`),
};

// -------------------- ROLES API --------------------
export const rolesApi = {
  getAll: (params) => apiClient.get("/roles", { params }),
  getById: (id) => apiClient.get(`/roles/${id}`),
  create: (data) => apiClient.post("/roles", data),
  update: (id, data) => apiClient.patch(`/roles/${id}`, data),
  delete: (id) => apiClient.delete(`/roles/${id}`),
};

// -------------------- plans API --------------------
export const plansApi = {
  getAll: (params) => apiClient.get("/plans", { params }),
  getById: (id) => apiClient.get(`/plans/${id}`),
  create: (data) => apiClient.post("/plans", data),
  update: (id, data) => apiClient.patch(`/plans/${id}`, data),
  delete: (id) => apiClient.delete(`/plans/${id}`),
  toggleActive: (id) => apiClient.put(`/plans/${id}/toggle-active`),
};


// -------------------- MEMBERSHIP API --------------------
export const membershipApi = {
  // 🔴 ADMIN: Assign (membership or RBA)
  assignPlan: (data) =>
    apiClient.post("/membership/assign", data),

  // 🔴 ADMIN: Extend membership
  extendMembership: (data) =>
    apiClient.post("/membership/extend", data),

  // 🟢 USER: Get membership status
  getStatus: () =>
    apiClient.get("/membership/status"),

  // 🟢 USER: Get RBA status
  getRbaStatus: () =>
    apiClient.get("/membership/rba/status"),
};

export const profileApi = {
  getById: (id) => apiClient.get(`/profile/${id}`),
};
// -------------------- PAYMENTS API --------------------
export const paymentsApi = {
  getAll: (params) => apiClient.get("/payments", { params }),
  getById: (id) => apiClient.get(`/payments/${id}`),
  getByUser: (userId) => apiClient.get(`/payments/user/${userId}`),
  getMyPayments: () => apiClient.get("/payments/my-payments"),
  getHistory: () => apiClient.get("/payments/history"),
  create: (data) => apiClient.post("/payments", data),
  update: (id, data) => apiClient.put(`/payments/${id}`, data),
  updateStatus: (id, status) =>
    apiClient.put(`/payments/${id}/status`, { status }),
  getStatsSummary: () => apiClient.get("/payments/stats/summary"),
};

// -------------------- TICKETS API --------------------
export const ticketsApi = {
  getAll: (params) => apiClient.get("/tickets", { params }),
  getById: (id) => apiClient.get(`/tickets/${id}`),
  getByUser: (userId) => apiClient.get(`/tickets/user/${userId}`),
  getMyTickets: () => apiClient.get("/tickets/my-tickets"),
  create: (data) => apiClient.post("/tickets", data),
  update: (id, data) => apiClient.put(`/tickets/${id}`, data),
  updateStatus: (id, status) =>
    apiClient.put(`/tickets/${id}/status`, { status }),
  assign: (id, adminId) =>
    apiClient.put(`/tickets/${id}/assign`, { assigned_admin: adminId }),
  addComment: (id, comment) =>
    apiClient.post(`/tickets/${id}/comments`, { comment }),
  getComments: (id) => apiClient.get(`/tickets/${id}/comments`),
  getStatsSummary: () => apiClient.get("/tickets/stats/summary"),
  getPriorityStats: () => apiClient.get("/tickets/stats/priority"),
};

// -------------------- AUDIT LOGS API --------------------
export const auditLogsApi = {
  getAll: (params) => apiClient.get("/audit-logs", { params }),
  getRecent: () => apiClient.get("/audit-logs/recent"),
  getActionsStats: () => apiClient.get("/audit-logs/stats/actions"),
  getMostActive: () => apiClient.get("/audit-logs/stats/most-active"),
  getByAdmin: (adminId) => apiClient.get(`/audit-logs/admin/${adminId}`),
  getByTargetUser: (userId) =>
    apiClient.get(`/audit-logs/target-user/${userId}`),
  cleanup: () => apiClient.delete("/audit-logs/cleanup"),
};

export const tourPackagesApi = {
  // ===== TOUR PACKAGES CRUD =====

  // Create tour package with main image
  createTourPackage: (formData) =>
    apiClient.post("/tours", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // Get all tour packages with filters
  getAllTourPackages: (params) => apiClient.get("/tours", { params }),

  // Get tour package by ID
  getTourPackageById: (id) => apiClient.get(`/tours/${id}`),

  // Get tour package by slug
  getTourPackageBySlug: (slug) => apiClient.get(`/tours/slug/${slug}`),

  // Update tour package (with optional main image)
  updateTourPackage: (id, formData) =>
    apiClient.put(`/tours/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // Delete/Deactivate tour package
  deleteTourPackage: (id) => apiClient.delete(`/tours/${id}`),

  // ===== GALLERY MANAGEMENT =====

  // Upload gallery images
  uploadGalleryImages: (id, files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));

    return apiClient.post(`/tours/${id}/gallery`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  // Remove gallery image by index
  removeGalleryImage: (id, imageIndex) =>
    apiClient.delete(`/tour-packages/${id}/gallery/${imageIndex}`),

  // ===== STATISTICS =====

  // Get tour package statistics
  getTourStats: () => apiClient.get("/tour-packages/stats"),

  // ===== DESTINATIONS =====

  // Link destinations to tour package
  linkDestinations: (tourId, destinationIds) =>
    apiClient.post(`/tour-packages/${tourId}/destinations`, { destinationIds }),

  // Update destinations for tour package
  updateDestinations: (tourId, destinationIds) =>
    apiClient.put(`/tour-packages/${tourId}/destinations`, { destinationIds }),

  // Get tour package destinations
  getTourDestinations: (tourId) =>
    apiClient.get(`/tour-packages/${tourId}/destinations`),

  // ===== ITINERARY MANAGEMENT =====

  // Create itinerary day
  createItineraryDay: (data) => apiClient.post("/tours/itinerary", data),

  // Update itinerary day
  updateItineraryDay: (id, data) =>
    apiClient.put(`/tours/itinerary/${id}`, data),

  // Delete itinerary day
  deleteItineraryDay: (id) => apiClient.delete(`/tours/itinerary/${id}`),

  // Get tour package itinerary
  getTourItinerary: (tourId) =>
    apiClient.get(`/tours/packages/${tourId}/itinerary`),

  // ===== DEPARTURES MANAGEMENT =====

  // Create departure
  createDeparture: (data) => apiClient.post("/tour-departures", data),

  // Get tour package departures
  getTourDepartures: (tourId, params) =>
    apiClient.get(`/tour-packages/${tourId}/departures`, { params }),

  // Update departure
  updateDeparture: (id, data) => apiClient.put(`/tour-departures/${id}`, data),

  // Toggle departure active status
  toggleDepartureActive: (id) =>
    apiClient.put(`/tour-departures/${id}/toggle-active`),

  // Delete departure
  deleteDeparture: (id) => apiClient.delete(`/tour-departures/${id}`),

  // ===== REVIEWS =====

  // Get tour package reviews
  getTourReviews: (tourId, params) =>
    apiClient.get(`/tour-packages/${tourId}/reviews`, { params }),

  // Create review
  createReview: (data) => apiClient.post("/tour-reviews", data),

  // Update review
  updateReview: (id, data) => apiClient.put(`/tour-reviews/${id}`, data),

  // Delete review
  deleteReview: (id) => apiClient.delete(`/tour-reviews/${id}`),

  // Verify review (admin)
  verifyReview: (id) => apiClient.put(`/tour-reviews/${id}/verify`),

  // ===== SEARCH & FILTERS =====

  // Advanced search
  searchTourPackages: (filters) =>
    apiClient.get("/tour-packages/search", { params: filters }),

  // Get featured tours
  getFeaturedTours: (limit = 6) =>
    apiClient.get("/tour-packages/featured", { params: { limit } }),

  // Get best seller tours
  getBestSellerTours: (limit = 6) =>
    apiClient.get("/tour-packages/best-sellers", { params: { limit } }),

  // Get tours by category
  getToursByCategory: (categoryId, params) =>
    apiClient.get(`/tour-packages/category/${categoryId}`, { params }),

  // Get tours by destination
  getToursByDestination: (destinationId, params) =>
    apiClient.get(`/tour-packages/destination/${destinationId}`, { params }),

  // ===== BULK OPERATIONS =====

  // Bulk update tour status
  bulkUpdateStatus: (ids, status) =>
    apiClient.post("/tour-packages/bulk/status", { ids, status }),

  // Bulk delete tours
  bulkDeleteTours: (ids) =>
    apiClient.post("/tour-packages/bulk/delete", { ids }),

  // ===== EXPORT =====

  // Export tours to CSV
  exportToursToCSV: (filters) =>
    apiClient.get("/tour-packages/export/csv", {
      params: filters,
      responseType: "blob",
    }),

  // Export tours to Excel
  exportToursToExcel: (filters) =>
    apiClient.get("/tour-packages/export/excel", {
      params: filters,
      responseType: "blob",
    }),

  // ===== METADATA =====

  // Get tour package metadata for SEO
  getTourMetadata: (id) => apiClient.get(`/tour-packages/${id}/metadata`),

  // Update tour package metadata
  updateTourMetadata: (id, metadata) =>
    apiClient.put(`/tour-packages/${id}/metadata`, metadata),

  // ===== ANALYTICS =====

  // Get tour package views analytics
  getTourAnalytics: (tourId, period = "month") =>
    apiClient.get(`/tour-packages/${tourId}/analytics`, { params: { period } }),

  // Increment tour views
  incrementViews: (tourId) => apiClient.post(`/tour-packages/${tourId}/views`),

  // Get popular tours
  getPopularTours: (limit = 10, period = "month") =>
    apiClient.get("/tour-packages/popular", { params: { limit, period } }),

  // ===== IMAGE OPTIMIZATION =====

  // Optimize tour images (admin)
  optimizeTourImages: (tourId) =>
    apiClient.post(`/tour-packages/${tourId}/optimize-images`),

  // Get image optimization status
  getImageOptimizationStatus: (jobId) =>
    apiClient.get(`/image-optimization/status/${jobId}`),
};

// Update the existing toursApi with simplified endpoints
export const toursApi = {
  // Keep existing public endpoints
  getAllPackages: (params) => apiClient.get("/tours/packages", { params }),
  getFeaturedTours: (limit) =>
    apiClient.get("/tours/packages/featured", { params: { limit } }),
  getPackageById: (id) => apiClient.get(`/tours/packages/${id}`),
  getPackageBySlug: (slug) => apiClient.get(`/tours/packages/slug/${slug}`),

  // Merge with tourPackagesApi for admin operations
  ...tourPackagesApi,

  // Other existing endpoints remain unchanged
  getAllCategories: (active = true) =>
    apiClient.get("/tours/categories", { params: { active } }),
  getAllDestinations: (params) =>
    apiClient.get("/tours/destinations", { params }),
  getPopularDestinations: (limit) =>
    apiClient.get("/tours/destinations/popular", { params: { limit } }),
  getDepartures: (tourId, params) =>
    apiClient.get(`/tours/departures/${tourId}`, { params }),

  // Categories with image upload support
  createCategoryWithImage: (formData) =>
    apiClient.post("/tour/categories", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  updateCategoryWithImage: (id, formData) =>
    apiClient.put(`/tour/categories/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // Keep existing for backward compatibility
  createCategory: (data) => apiClient.post("/tours/categories", data),
  updateCategory: (id, data) => apiClient.put(`/tours/categories/${id}`, data),
  deleteCategory: (id) => apiClient.delete(`/tours/categories/${id}`),
  createDestinationWithImage: (formData) =>
    apiClient.post("/tours/destinations", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  updateDestinationWithImage: (id, formData) =>
    apiClient.put(`/tours/destinations/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  // Destinations Admin
  createDestination: (data) => apiClient.post("/tours/destinations", data),
  getDestinationById: (id) => apiClient.get(`/tours/destinations/${id}`),
  updateDestination: (id, data) =>
    apiClient.put(`/tours/destinations/${id}`, data),
  toggleDestinationActive: (id) =>
    apiClient.put(`/tours/destinations/${id}/toggle-active`),
  deleteDestination: (id) => apiClient.delete(`/tours/destinations/${id}`),

  // Bookings
  createBooking: (data) => apiClient.post("/tours/bookings", data),
  getUserBookings: (params) => apiClient.get("/tours/my-bookings", { params }),
  getAllBookings: (params) => apiClient.get("/tours/bookings", { params }),
  getBookingById: (id) => apiClient.get(`/tours/bookings/${id}`),
  updateBookingStatus: (id, data) =>
    apiClient.put(`/tours/bookings/${id}/status`, data),

  // Stats
  getTourStats: () => apiClient.get("/tours/stats"),
};
export const uploadApi = {
  uploadTourItineraryImages: async ({ tourId, dayNumber, files }) => {
    if (!tourId || !dayNumber) {
      throw new Error("tourId and dayNumber are required");
    }

    const formData = new FormData();

    // ✅ FIELDS FIRST (ABSOLUTELY REQUIRED)
    formData.append("tourId", String(tourId));
    formData.append("dayNumber", String(dayNumber));

    // ✅ FILES AFTER
    files.forEach((file) => {
      formData.append("images", file);
    });

    return apiClient.post("/upload/tour/itinerary", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  uploadTourPackageImages: async (packageId, files) => {
    if (!packageId) throw new Error("packageId is required");

    const formData = new FormData();
    formData.append("packageId", String(packageId));
    files.forEach((file) => formData.append("images", file));

    const res = await apiClient.post("/upload/tour/package", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return res; // array of { url, size, filename }
  },
};

export const dashboardApi = {
  getStats: () => apiClient.get("/dashboard/stats"),

  getQuickStats: () => apiClient.get("/dashboard/quick-stats"),

  getRecentActivities: () => apiClient.get("/dashboard/recent-activities"),

  getApplicationStats: () => apiClient.get("/dashboard/payment-stats"),

  getSystemHealth: () => apiClient.get("/dashboard/system-health"),
  getTourDashboardStats: () => apiClient.get("/tours/stats"),
  getTourDashboardStats: () => apiClient.get("/dashboard/tours/stats"),

  // Get tour booking analytics
  getTourBookingAnalytics: (period = "month") =>
    apiClient.get("/dashboard/tours/analytics", { params: { period } }),
};

// -------------------- BLOGS API --------------------
export const blogsApi = {
  // -------- Public --------
  getAll: (params) => apiClient.get("/blogs", { params }),

  getBySlug: (slug) => apiClient.get(`/blogs/${slug}`),

  create: (data, file) => {
    const formData = new FormData();

    // 1. Append the text fields
    Object.keys(data).forEach((key) => {
      if (key === "metaKeywords" && Array.isArray(data[key])) {
        // Send array as JSON string or individual entries
        formData.append(key, JSON.stringify(data[key]));
      } else if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });

    // 2. Append the image file if it exists
    if (file) {
      formData.append("image", file);
    }

    return apiClient.post("/blogs", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  update: (slug, data, file) => {
    const formData = new FormData();

    Object.keys(data).forEach((key) => {
      if (key === "metaKeywords" && Array.isArray(data[key])) {
        formData.append(key, JSON.stringify(data[key]));
      } else if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });

    if (file) {
      formData.append("image", file);
    }

    return apiClient.put(`/blogs/${slug}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  delete: (slug) => apiClient.delete(`/blogs/${slug}`),

  cleanupOrphanedImages: () => apiClient.post("/blogs/cleanup/orphaned-images"),
};

// Export default axios client
export default apiClient;
