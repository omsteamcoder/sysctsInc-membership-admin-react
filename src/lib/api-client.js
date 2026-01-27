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

  // ===== BULK =====
  bulkCreate: (formData) =>
    apiClient.post("/users/bulk-onboard", formData, {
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

  // ♻️ Recycle bin
  getDeleted: () => apiClient.get("/profile/deleted"),

  // 🗑 Soft delete
  softDelete: (id) => apiClient.delete(`/profile/${id}`),

  // ♻️ Restore
  restore: (id) => apiClient.patch(`/profile/${id}/restore`),

  // 💥 Hard delete
  hardDelete: (id) => apiClient.delete(`/profile/${id}/hard`),};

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

// -------------------- TOURS API --------------------
export const toursApi = {
  // ========== PUBLIC ENDPOINTS ==========

  // Tour Packages
  getAllPackages: (params) => apiClient.get("/tours/packages", { params }),

  getFeaturedTours: (limit) =>
    apiClient.get("/tours/packages/featured", { params: { limit } }),

  getPackageById: (id) => apiClient.get(`/tours/packages/${id}`),

  getPackageBySlug: (slug) => apiClient.get(`/tours/packages/slug/${slug}`),

  // Tour Categories
  getAllCategories: (active = true) =>
    apiClient.get("/tours/categories", { params: { active } }),

  // Tour Destinations
  getAllDestinations: (params) =>
    apiClient.get("/tours/destinations", { params }),

  getPopularDestinations: (limit) =>
    apiClient.get("/tours/destinations/popular", { params: { limit } }),

  // Tour Departures
  getDepartures: (tourId, params) =>
    apiClient.get(`/tours/departures/${tourId}`, { params }),

  // ========== PROTECTED ENDPOINTS (User Bookings) ==========

  createBooking: (data) => apiClient.post("/tours/bookings", data),

  getUserBookings: (params) => apiClient.get("/tours/my-bookings", { params }),

  // ========== ADMIN ENDPOINTS ==========

  // Tour Categories Admin
  createCategory: (data) => apiClient.post("/tours/categories", data),

  updateCategory: (id, data) => apiClient.put(`/tours/categories/${id}`, data),

  deleteCategory: (id) => apiClient.delete(`/tours/categories/${id}`),

  // Tour Packages Admin
  createPackage: (data) => apiClient.post("/tours/packages", data),

  updatePackage: (id, data) => apiClient.put(`/tours/packages/${id}`, data),

  deletePackage: (id) => apiClient.delete(`/tours/packages/${id}`),

  togglePackageActive: (id) =>
    apiClient.put(`/tours/packages/${id}/toggle-active`),

  togglePackageFeatured: (id) =>
    apiClient.put(`/tours/packages/${id}/toggle-featured`),

  // Tour Departures Admin
  createDeparture: (data) => apiClient.post("/tours/departures", data),

  // Tour Stats & Analytics
  getTourStats: () => apiClient.get("/tours/stats"),

  // Booking Admin
  updateBookingStatus: (id, data) =>
    apiClient.put(`/tours/bookings/${id}/status`, data),
};

export const dashboardApi = {
  getStats: () => apiClient.get("/dashboard/stats"),

  getQuickStats: () => apiClient.get("/dashboard/quick-stats"),

  getRecentActivities: () => apiClient.get("/dashboard/recent-activities"),

  getApplicationStats: () => apiClient.get("/dashboard/payment-stats"),

  getSystemHealth: () => apiClient.get("/dashboard/system-health"),
  getTourDashboardStats: () => apiClient.get("/tours/stats"),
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
