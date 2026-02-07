import React, { useState, useEffect, useCallback, useMemo } from "react";
import { usersApi, rolesApi } from "../lib/api-client";
import UserCard from "../components/users/UserCard";
import UserListItem from "../components/users/UserListItem";
import {
  Search,
  UserPlus,
  Loader2,
  Filter,
  Users,
  Grid,
  List,
  Settings,
  ChevronDown,
  CreditCard,
  AlertTriangle,
  ChevronUp,
  Calendar,
  UserCheck,
  UserX,
  Clock,
  Star,
  Download,
  RefreshCw,
  MoreVertical,
  X,
  Check,
  AlertCircle,
  BarChart3,
  Eye,
  EyeOff,
  Shield,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { Link } from "react-router-dom";
import ImportUsersModal from "../components/users/ImportUsersModal";
import { toast } from "react-hot-toast";

const UserList = () => {
  // State Management
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [viewMode, setViewMode] = useState(() => {
    const savedView = localStorage.getItem("userListViewMode");
    return savedView || "list";
  });
  const [showImportModal, setShowImportModal] = useState(false);
  const [roles, setRoles] = useState([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [legacyFilter, setLegacyFilter] = useState("all");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");
  const [dateRange, setDateRange] = useState("all");
  const [showColumns, setShowColumns] = useState({
    email: true,
    role: true,
    status: true,
    lastActive: true,
    logins: true,
    createdAt: true,
  });
  const [bulkActions, setBulkActions] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState(new Set());
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    legacy: 0,
    newToday: 0,
  });
  const [showStats, setShowStats] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [showPaymentAlerts, setShowPaymentAlerts] = useState(true);
  // Load view preference on mount
  console.log(users);

  useEffect(() => {
    const savedView = localStorage.getItem("userListViewMode");
    if (savedView) setViewMode(savedView);
  }, []);

  // Save view preference when changed
  useEffect(() => {
    localStorage.setItem("userListViewMode", viewMode);
  }, [viewMode]);

  // Fetch users with enhanced data
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await usersApi.getAll();
      const usersArray = Array.isArray(data) ? data : [];
      setUsers(usersArray);

      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      const statsData = {
        total: usersArray.length,
        active: usersArray.filter((u) => u.can_login).length,
        inactive: usersArray.filter((u) => !u.can_login).length,
        legacy: usersArray.filter((u) => u.legacy_user_flag).length,
        newToday: usersArray.filter((u) => {
          const created = new Date(u.created_at);
          return created >= today;
        }).length,
        // Fix payment stats calculation
        paymentPending: usersArray.filter((u) => u.payment_status === "pending")
          .length,
        paymentCompleted: usersArray.filter(
          (u) => u.payment_status === "completed",
        ).length,
        paymentOverdue: usersArray.filter((u) => u.payment_status === "overdue")
          .length,
      };
      setStats(statsData);

      toast.success(`Loaded ${usersArray.length} users`);
    } catch (err) {
      console.error("Failed to load users", err);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      const data = await rolesApi.getAll();
      setRoles(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load roles", err);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, [fetchUsers, fetchRoles]);

  const filteredUsers = useMemo(() => {
    return users
      .filter((user) => {
        // Search across multiple fields
        const searchLower = searchQuery.toLowerCase();
        const matchesSearch =
          searchQuery === "" ||
          user.name?.toLowerCase().includes(searchLower) ||
          user.email?.toLowerCase().includes(searchLower) ||
          user.mobile?.toLowerCase().includes(searchLower) ||
          user.pan_number?.toLowerCase().includes(searchLower) ||
          user.id?.toString().includes(searchQuery);

        // Role filter
        const matchesRole =
          roleFilter === "all" || user.role_name === roleFilter;

        // Status filter
        const matchesStatus =
          statusFilter === "all" ||
          (statusFilter === "active" && user.can_login) ||
          (statusFilter === "inactive" && !user.can_login);

        // Legacy filter
        const matchesLegacy =
          legacyFilter === "all" ||
          (legacyFilter === "legacy" && user.legacy_user_flag) ||
          (legacyFilter === "non-legacy" && !user.legacy_user_flag);

        // Date range filter
        let matchesDate = true;
        if (dateRange !== "all" && user.created_at) {
          const createdDate = new Date(user.created_at);
          const now = new Date();
          const daysDiff = Math.floor(
            (now - createdDate) / (1000 * 60 * 60 * 24),
          );

          switch (dateRange) {
            case "today":
              matchesDate = daysDiff === 0;
              break;
            case "week":
              matchesDate = daysDiff <= 7;
              break;
            case "month":
              matchesDate = daysDiff <= 30;
              break;
            case "year":
              matchesDate = daysDiff <= 365;
              break;
          }
        }

        // Payment filter - fixed
        let matchesPayment = true;
        if (paymentFilter !== "all") {
          switch (paymentFilter) {
            case "completed":
              matchesPayment = user.payment_status === "completed";
              break;
            case "pending":
              matchesPayment = user.payment_status === "pending";
              break;
            case "overdue":
              matchesPayment = user.payment_status === "overdue";
              break;
            case "none":
              matchesPayment =
                !user.payment_status || user.payment_status === "";
              break;
            default:
              matchesPayment = true;
          }
        }

        return (
          matchesSearch &&
          matchesRole &&
          matchesStatus &&
          matchesLegacy &&
          matchesDate &&
          matchesPayment
        );
      })
      .sort((a, b) => {
        let aValue = a[sortBy];
        let bValue = b[sortBy];

        // Handle undefined values
        if (aValue === undefined || aValue === null) aValue = "";
        if (bValue === undefined || bValue === null) bValue = "";

        // Handle date sorting
        if (
          sortBy.includes("_at") ||
          sortBy === "created_at" ||
          sortBy === "last_login_at"
        ) {
          aValue = new Date(aValue).getTime();
          bValue = new Date(bValue).getTime();
        }

        // Handle string comparison
        if (typeof aValue === "string" && typeof bValue === "string") {
          return sortOrder === "asc"
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        }

        // Handle number comparison
        return sortOrder === "asc" ? aValue - bValue : bValue - aValue;
      });
  }, [
    users,
    searchQuery,
    roleFilter,
    statusFilter,
    legacyFilter,
    dateRange,
    paymentFilter,
    sortBy,
    sortOrder,
  ]);

  // Handle view mode change
  const handleViewModeChange = (mode) => {
    setViewMode(mode);
  };

  // Handle sort change
  const handleSortChange = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery("");
    setRoleFilter("all");
    setStatusFilter("all");
    setLegacyFilter("all");
    setDateRange("all");
    setPaymentFilter("all"); // Add this line
    setSortBy("created_at");
    setSortOrder("desc");
    setShowAdvancedFilters(false);
    setSelectedUsers(new Set());
    toast.success("All filters cleared");
  };

  // Toggle user selection
  const toggleUserSelection = (userId) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedUsers(newSelected);
  };

  // Select all visible users
  const selectAllVisible = () => {
    const allIds = new Set(filteredUsers.map((user) => user.id));
    setSelectedUsers(allIds);
  };

  // Clear selection
  const clearSelection = () => {
    setSelectedUsers(new Set());
  };

  // Bulk actions
  const handleBulkAction = async (action) => {
    if (selectedUsers.size === 0) {
      toast.error("No users selected");
      return;
    }

    const userIds = Array.from(selectedUsers);

    switch (action) {
      case "activate":
        try {
          await Promise.all(
            userIds.map((id) => usersApi.enableUser(id, "Temp123!")),
          );
          toast.success(`Activated ${userIds.length} users`);
          fetchUsers();
          clearSelection();
        } catch {
          toast.error("Failed to activate users");
        }
        break;

      case "deactivate":
        try {
          await Promise.all(userIds.map((id) => usersApi.disableUser(id)));
          toast.success(`Deactivated ${userIds.length} users`);
          fetchUsers();
          clearSelection();
        } catch {
          toast.error("Failed to deactivate users");
        }
        break;

      case "export":
        // Implement export logic
        toast.success(`Preparing export for ${userIds.length} users`);
        break;

      case "delete":
        if (window.confirm(`Move ${userIds.length} users to recycle bin?`)) {
          try {
            await Promise.all(userIds.map((id) => usersApi.softDelete(id)));
            toast.success(`Moved ${userIds.length} users to recycle bin`);
            fetchUsers();
            clearSelection();
          } catch {
            toast.error("Failed to delete users");
          }
        }
        break;
    }
  };

  // Quick stats component
  const QuickStats = () => (
    <div
      className={`bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-gray-800 dark:to-gray-900 border border-indigo-100 dark:border-gray-700 rounded-2xl p-4 mb-6 transition-all ${showStats ? "block" : "hidden"}`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <BarChart3
            size={18}
            className="text-indigo-600 dark:text-indigo-400"
          />
          <h3 className="font-bold text-gray-900 dark:text-white">
            User Overview
          </h3>
        </div>
        <button
          onClick={() => setShowStats(!showStats)}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          {showStats ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
          <div className="text-2xl font-black text-gray-900 dark:text-white">
            {stats.total}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
            Total Users
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800/50 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {stats.active}
          </div>
          <div className="text-xs text-emerald-500 dark:text-emerald-400 font-medium">
            Active
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800/50 p-3 rounded-xl border border-rose-100 dark:border-rose-900/30">
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400">
            {stats.inactive}
          </div>
          <div className="text-xs text-rose-500 dark:text-rose-400 font-medium">
            Inactive
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800/50 p-3 rounded-xl border border-amber-100 dark:border-amber-900/30">
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
            {stats.legacy}
          </div>
          <div className="text-xs text-amber-500 dark:text-amber-400 font-medium">
            Legacy
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800/50 p-3 rounded-xl border border-blue-100 dark:border-blue-900/30">
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
            {stats.newToday}
          </div>
          <div className="text-xs text-blue-500 dark:text-blue-400 font-medium">
            New Today
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800/50 p-3 rounded-xl border border-red-100 dark:border-red-900/30">
          <div className="text-2xl font-black text-red-600 dark:text-red-400">
            {stats.paymentOverdue || 0}
          </div>
          <div className="text-xs text-red-500 dark:text-red-400 font-medium">
            Payment Overdue
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800/50 p-3 rounded-xl border border-amber-100 dark:border-amber-900/30">
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
            {stats.paymentPending || 0}
          </div>
          <div className="text-xs text-amber-500 dark:text-amber-400 font-medium">
            Payment Pending
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800/50 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {stats.paymentCompleted || 0}
          </div>
          <div className="text-xs text-emerald-500 dark:text-emerald-400 font-medium">
            Payment Completed
          </div>
        </div>
      </div>
    </div>
  );

  // Mobile filter panel
  const MobileFilterPanel = () => (
    <div
      className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity ${mobileFilterOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
    >
      <div
        className={`absolute right-0 top-0 h-full w-full max-w-sm bg-white dark:bg-gray-900 shadow-2xl transform transition-transform ${mobileFilterOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Filters & Sort
            </h2>
            <button
              onClick={() => setMobileFilterOpen(false)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-6">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Search
              </label>
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Search users..."
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Payment Status
              </label>
              <select
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl py-2.5 px-3 text-gray-900 dark:text-white"
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
              >
                <option value="all">All Payments</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
                <option value="none">No Payment</option>
              </select>
            </div>
            {/* Role Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Role
              </label>
              <select
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl py-2.5 px-3 text-gray-900 dark:text-white"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="all">All Roles</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.name}>
                    {role.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Status
              </label>
              <select
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl py-2.5 px-3 text-gray-900 dark:text-white"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Created Date
              </label>
              <select
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl py-2.5 px-3 text-gray-900 dark:text-white"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
                <option value="year">Last Year</option>
              </select>
            </div>

            {/* Sort Options */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Sort By
              </label>
              <div className="space-y-2">
                {[
                  { value: "created_at", label: "Created Date" },
                  { value: "name", label: "Name" },
                  { value: "email", label: "Email" },
                  { value: "last_login_at", label: "Last Active" },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleSortChange(option.value)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg border ${sortBy === option.value ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20" : "border-gray-200 dark:border-gray-700"}`}
                  >
                    <span className="font-medium">{option.label}</span>
                    {sortBy === option.value && (
                      <span className="text-indigo-600 dark:text-indigo-400">
                        {sortOrder === "asc" ? "↑" : "↓"}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex gap-3">
              <button
                onClick={clearFilters}
                className="flex-1 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                Clear All
              </button>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Sort button component
  const SortButton = ({ field, children }) => (
    <button
      onClick={() => handleSortChange(field)}
      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
        sortBy === field
          ? "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
          : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400"
      }`}
    >
      {children}
      {sortBy === field && (
        <span className="text-[10px]">{sortOrder === "asc" ? "↑" : "↓"}</span>
      )}
    </button>
  );

  return (
    <div className="w-full mx-auto px-2 sm:px-4 lg:px-6 space-y-6">
      {/* Mobile Filter Panel */}
      <MobileFilterPanel />

      {/* Header Section */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl text-white shadow-lg shrink-0">
              <Users size={22} />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">
                User Management
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium mt-0.5">
                Manage all user accounts and permissions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Mobile Filter Button */}
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="md:hidden p-2.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <Filter size={18} />
            </button>

            {/* Recycle Bin Link */}
            <Link
              to="/users/recycle-bin"
              className="hidden sm:flex items-center gap-1.5 text-rose-600 hover:text-rose-700 text-sm font-semibold px-3 py-2 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-colors"
            >
              <MoreVertical size={16} />
              <span>Recycle Bin</span>
            </Link>

            {/* Import Button */}
            <button
              onClick={() => setShowImportModal(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-green-600 text-white px-3 py-2.5 rounded-xl font-bold shadow-md hover:opacity-90 transition-all active:scale-95 text-sm"
            >
              <Download size={16} />
              <span className="hidden sm:inline">Import</span>
            </button>

            {/* View Mode Toggle */}
            <div className="hidden sm:flex items-center bg-white dark:bg-gray-800 rounded-xl p-1 border border-gray-200 dark:border-gray-700 shadow-sm">
              <button
                onClick={() => handleViewModeChange("list")}
                className={`p-2 rounded-lg transition-all ${
                  viewMode === "list"
                    ? "bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                }`}
                title="List View"
              >
                <List size={18} />
              </button>
              <button
                onClick={() => handleViewModeChange("grid")}
                className={`p-2 rounded-lg transition-all ${
                  viewMode === "grid"
                    ? "bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                }`}
                title="Grid View"
              >
                <Grid size={18} />
              </button>
            </div>

            {/* Add User Button */}
            <Link
              to="/edit-user/new"
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2.5 rounded-xl font-bold shadow-md hover:opacity-90 transition-all active:scale-95 text-sm"
            >
              <UserPlus size={18} />
              <span className="hidden sm:inline">Add User</span>
              <span className="sm:hidden">Add</span>
            </Link>
          </div>
        </div>

        {/* Quick Stats */}
        <QuickStats />
        {showPaymentAlerts &&
          (stats.paymentOverdue > 0 || stats.paymentPending > 0) && (
            <div
              className={`rounded-2xl p-4 mb-6 border ${stats.paymentOverdue > 0 ? "bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/30" : "bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-900/30"}`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <AlertTriangle
                    size={20}
                    className={
                      stats.paymentOverdue > 0
                        ? "text-red-600 dark:text-red-400"
                        : "text-amber-600 dark:text-amber-400"
                    }
                  />
                  <h3 className="font-bold text-gray-900 dark:text-white">
                    Payment Attention Required
                  </h3>
                </div>
                <button
                  onClick={() => setShowPaymentAlerts(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {stats.paymentOverdue > 0 && (
                  <div className="bg-white dark:bg-gray-800/50 p-3 rounded-xl border border-red-200 dark:border-red-800/50">
                    <div className="text-lg font-black text-red-600 dark:text-red-400">
                      {stats.paymentOverdue}
                    </div>
                    <div className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                      Overdue Payments
                    </div>
                    <button
                      onClick={() => {
                        setPaymentFilter("overdue");
                        setShowAdvancedFilters(true);
                      }}
                      className="mt-2 text-xs text-red-600 dark:text-red-400 font-medium hover:underline"
                    >
                      View all →
                    </button>
                  </div>
                )}

                {stats.paymentPending > 0 && (
                  <div className="bg-white dark:bg-gray-800/50 p-3 rounded-xl border border-amber-200 dark:border-amber-800/50">
                    <div className="text-lg font-black text-amber-600 dark:text-amber-400">
                      {stats.paymentPending}
                    </div>
                    <div className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                      Pending Payments
                    </div>
                    <button
                      onClick={() => {
                        setPaymentFilter("pending");
                        setShowAdvancedFilters(true);
                      }}
                      className="mt-2 text-xs text-amber-600 dark:text-amber-400 font-medium hover:underline"
                    >
                      View all →
                    </button>
                  </div>
                )}

                <div className="bg-white dark:bg-gray-800/50 p-3 rounded-xl border border-gray-200 dark:border-gray-700">
                  <div className="text-lg font-black text-gray-900 dark:text-white">
                    {stats.paymentCompleted}
                  </div>
                  <div className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                    Completed Payments
                  </div>
                  <button
                    onClick={() => {
                      setPaymentFilter("completed");
                      setShowAdvancedFilters(true);
                    }}
                    className="mt-2 text-xs text-gray-600 dark:text-gray-400 font-medium hover:underline"
                  >
                    View all →
                  </button>
                </div>
              </div>
            </div>
          )}
        {/* Bulk Actions Bar */}
        {selectedUsers.size > 0 && (
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-gray-800 dark:to-gray-900 border border-indigo-100 dark:border-gray-700 rounded-2xl p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                  <UserCheck
                    size={16}
                    className="text-indigo-600 dark:text-indigo-400"
                  />
                </div>
                <div>
                  <p className="font-bold text-gray-900 dark:text-white">
                    {selectedUsers.size} user
                    {selectedUsers.size !== 1 ? "s" : ""} selected
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Apply actions to all selected users
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleBulkAction("activate")}
                  className="px-3 py-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-lg font-medium text-sm hover:bg-emerald-200 dark:hover:bg-emerald-900/50"
                >
                  Activate
                </button>
                <button
                  onClick={() => handleBulkAction("deactivate")}
                  className="px-3 py-2 bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 rounded-lg font-medium text-sm hover:bg-rose-200 dark:hover:bg-rose-900/50"
                >
                  Deactivate
                </button>
                <button
                  onClick={() => handleBulkAction("delete")}
                  className="px-3 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg font-medium text-sm hover:bg-gray-200 dark:hover:bg-gray-700"
                >
                  Delete
                </button>
                <button
                  onClick={clearSelection}
                  className="px-3 py-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-lg font-medium text-sm hover:bg-indigo-200 dark:hover:bg-indigo-900/50"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Filter Bar - Desktop Only */}
        <div className="hidden md:block bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 shadow-sm">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1 relative group">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors"
                size={18}
              />
              <input
                type="text"
                placeholder="Search users by name, email, ID, or phone..."
                className="w-full pl-11 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white border-none rounded-xl focus:ring-2 focus:ring-indigo-500 font-medium transition-all text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Filter Controls */}
            <div className="flex flex-wrap gap-2">
              {/* Role Filter */}
              <div className="relative min-w-[120px]">
                <select
                  className="w-full bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl py-2.5 px-3 text-sm text-gray-700 dark:text-gray-200 font-medium appearance-none cursor-pointer focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <option value="all">All Roles</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.name}>
                      {role.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"
                  size={16}
                />
              </div>

              {/* Status Filter */}
              <div className="relative min-w-[120px]">
                <select
                  className="w-full bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl py-2.5 px-3 text-sm text-gray-700 dark:text-gray-200 font-medium appearance-none cursor-pointer"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                <ChevronDown
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"
                  size={16}
                />
              </div>

              {/* Payment Filter */}
              <div className="relative min-w-[140px]">
                <select
                  className="w-full bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl py-2.5 px-3 text-sm text-gray-700 dark:text-gray-200 font-medium appearance-none cursor-pointer"
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                >
                  <option value="all">All Payments</option>
                  <option value="completed">Completed</option>
                  <option value="pending">Pending</option>
                  <option value="overdue">Overdue</option>
                  <option value="none">No Payment</option>
                </select>
                <CreditCard
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"
                  size={16}
                />
              </div>

              {/* Advanced Filters Toggle */}
              <button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all border ${
                  showAdvancedFilters
                    ? "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800"
                    : "bg-gray-50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Settings size={16} />
                <span>Advanced</span>
              </button>

              {/* Clear Filters */}
              {(searchQuery ||
                roleFilter !== "all" ||
                statusFilter !== "all" ||
                dateRange !== "all" ||
                paymentFilter !== "all") && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-2 px-4 py-2.5 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-xl font-bold text-sm hover:bg-rose-100 dark:hover:bg-rose-900/30 transition-colors"
                >
                  <X size={16} />
                  <span>Clear</span>
                </button>
              )}

              {/* Refresh Button */}
              <button
                onClick={fetchUsers}
                className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-200 rounded-xl font-bold text-sm hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                title="Refresh users"
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </div>

          {/* Advanced Filters & Sort */}
          {showAdvancedFilters && (
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 animate-in fade-in slide-in-from-top-2">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase tracking-wider font-bold text-gray-400 dark:text-gray-500">
                    Sort By
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { field: "created_at", label: "Newest" },
                      { field: "name", label: "Name" },
                      { field: "email", label: "Email" },
                      { field: "role_name", label: "Role" },
                      { field: "last_login_at", label: "Last Active" },
                      { field: "login_count", label: "Logins" },
                    ].map(({ field, label }) => (
                      <SortButton key={field} field={field}>
                        {label}
                      </SortButton>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase tracking-wider font-bold text-gray-400 dark:text-gray-500">
                    Legacy
                  </span>
                  <select
                    className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg py-1.5 px-3 text-sm"
                    value={legacyFilter}
                    onChange={(e) => setLegacyFilter(e.target.value)}
                  >
                    <option value="all">All</option>
                    <option value="legacy">Legacy Only</option>
                    <option value="non-legacy">Non-Legacy</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Showing{" "}
            <span className="text-gray-900 dark:text-white font-bold">
              {filteredUsers.length}
            </span>{" "}
            of {users.length} users
          </span>

          {filteredUsers.length !== users.length && (
            <button
              onClick={clearFilters}
              className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              Clear filters
            </button>
          )}

          {/* View Mode Toggle - Mobile */}
          <div className="sm:hidden flex items-center gap-1">
            <span className="text-xs text-gray-500">View:</span>
            <button
              onClick={() =>
                handleViewModeChange(viewMode === "list" ? "grid" : "list")
              }
              className="p-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg"
            >
              {viewMode === "list" ? <Grid size={14} /> : <List size={14} />}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Select All */}
          {filteredUsers.length > 0 && (
            <button
              onClick={
                selectedUsers.size === filteredUsers.length
                  ? clearSelection
                  : selectAllVisible
              }
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              {selectedUsers.size === filteredUsers.length
                ? "Deselect all"
                : "Select all"}
            </button>
          )}

          {/* Download/Export */}
          <button
            onClick={() => handleBulkAction("export")}
            className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            <Download size={14} />
            Export
          </button>
        </div>
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="relative">
            <div className="w-12 h-12 border-4 border-indigo-100 dark:border-indigo-900/50 rounded-full"></div>
            <div className="absolute top-0 left-0 w-12 h-12 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
          </div>
          <p className="mt-4 text-sm text-gray-400 font-medium animate-pulse">
            Loading users...
          </p>
        </div>
      ) : (
        <>
          {/* Grid View */}
          {viewMode === "grid" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredUsers.map((user) => (
                <div key={user.id} className="relative">
                  {selectedUsers.has(user.id) && (
                    <div className="absolute top-3 right-3 z-10">
                      <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center">
                        <Check size={14} className="text-white" />
                      </div>
                    </div>
                  )}
                  <div
                    onClick={() => toggleUserSelection(user.id)}
                    className={`cursor-pointer transition-transform hover:scale-[1.02] ${selectedUsers.has(user.id) ? "ring-2 ring-indigo-500" : ""}`}
                  >
                    <UserCard
                      user={user}
                      isSelf={user.id === 1}
                      onRefresh={fetchUsers}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* List View */}
          {viewMode === "list" && (
            <>
              {/* Mobile List View */}
              <div className="sm:hidden space-y-3">
                {filteredUsers.map((user) => (
                  <div key={user.id} className="relative">
                    <div
                      onClick={() => toggleUserSelection(user.id)}
                      className={`absolute top-3 left-3 z-10 w-5 h-5 rounded border ${selectedUsers.has(user.id) ? "bg-indigo-600 border-indigo-600" : "bg-white border-gray-300"}`}
                    >
                      {selectedUsers.has(user.id) && (
                        <Check
                          size={12}
                          className="text-white absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      )}
                    </div>
                    <UserListItem
                      user={user}
                      isSelf={user.id === 1}
                      onRefresh={fetchUsers}
                    />
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden sm:block bg-white dark:bg-gray-800/40 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden shadow-sm">
                {/* Table Header */}
                <div className="grid grid-cols-12 gap-4 p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/20">
                  <div className="col-span-1">
                    <input
                      type="checkbox"
                      checked={
                        selectedUsers.size === filteredUsers.length &&
                        filteredUsers.length > 0
                      }
                      onChange={
                        selectedUsers.size === filteredUsers.length
                          ? clearSelection
                          : selectAllVisible
                      }
                      className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500"
                    />
                  </div>
                  <div className="col-span-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                    User
                  </div>
                  <div className="col-span-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                    Contact
                  </div>
                  <div className="col-span-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                    Role & Status
                  </div>
                  <div className="col-span-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                    Activity
                  </div>
                  <div className="col-span-2 text-xs font-bold uppercase tracking-wider text-gray-400 text-right">
                    Actions
                  </div>
                </div>

                {/* Table Rows */}
                <div className="divide-y divide-gray-100 dark:divide-gray-700">
                  {filteredUsers.map((user) => (
                    <div
                      key={user.id}
                      className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors"
                    >
                      <div className="grid grid-cols-12 gap-4 p-4 items-center">
                        {/* Checkbox */}
                        <div className="col-span-1">
                          <input
                            type="checkbox"
                            checked={selectedUsers.has(user.id)}
                            onChange={() => toggleUserSelection(user.id)}
                            className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500"
                          />
                        </div>

                        {/* User Info */}
                        <div className="col-span-2">
                          <div className="flex items-center gap-3">
                            <div>
                              <div className="font-semibold text-gray-900 dark:text-white">
                                {user.name}
                                {user.id === 1 && (
                                  <span className="ml-2 text-xs px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded">
                                    You
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-gray-500 mt-0.5">
                                ID: #{user.id}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Contact */}
                        <div className="col-span-2">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm">
                              <Mail size={12} className="text-gray-400" />
                              <span className="truncate">{user.email}</span>
                            </div>
                            {user.mobile && (
                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <Phone size={12} />
                                {user.mobile}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Role & Status */}
                        <div className="col-span-2">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Shield size={12} className="text-indigo-500" />
                              <span className="text-sm font-medium">
                                {user.role_name || "Member"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div
                                className={`w-2 h-2 rounded-full ${user.can_login ? "bg-emerald-500" : "bg-rose-500"}`}
                              />
                              <span
                                className={`text-xs font-medium ${user.can_login ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}
                              >
                                {user.can_login ? "Active" : "Inactive"}
                              </span>
                              {user.legacy_user_flag && (
                                <span className="text-xs px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded">
                                  Legacy
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Activity */}
                        <div className="col-span-2">
                          <div className="space-y-1">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              <Clock size={12} className="inline mr-1" />
                              {user.last_login_at
                                ? new Date(
                                    user.last_login_at,
                                  ).toLocaleDateString()
                                : "Never"}
                            </div>
                            <div className="text-xs text-gray-500">
                              {user.login_count || 0} logins
                            </div>
                            {user.created_at && (
                              <div className="text-xs text-gray-400">
                                Joined{" "}
                                {new Date(user.created_at).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="col-span-2">
                          <UserListItem
                            user={user}
                            isSelf={user.id === 1}
                            onRefresh={fetchUsers}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Empty State */}
          {filteredUsers.length === 0 && (
            <div className="text-center py-12 bg-gray-50/30 dark:bg-gray-900/20 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-800">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                <Users className="text-gray-300 dark:text-gray-600" size={28} />
              </div>
              <h3 className="text-lg font-bold text-gray-600 dark:text-gray-300 mb-2">
                {searchQuery || roleFilter !== "all" || statusFilter !== "all"
                  ? "No matching users found"
                  : "No users yet"}
              </h3>
              <p className="text-sm text-gray-400 mb-6 max-w-md mx-auto">
                {searchQuery || roleFilter !== "all" || statusFilter !== "all"
                  ? "Try adjusting your filters or search terms"
                  : "Get started by adding your first user"}
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                {(searchQuery ||
                  roleFilter !== "all" ||
                  statusFilter !== "all" ||
                  paymentFilter !== "all") && (
                  <button
                    onClick={clearFilters}
                    className="px-5 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  >
                    Clear All Filters
                  </button>
                )}
                <Link
                  to="/edit-user/new"
                  className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold shadow-lg hover:opacity-90 transition-all"
                >
                  Add First User
                </Link>
              </div>
            </div>
          )}
        </>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <ImportUsersModal
          isOpen={showImportModal}
          onClose={() => setShowImportModal(false)}
          onSuccess={fetchUsers}
        />
      )}

      {/* Footer Actions */}
      {filteredUsers.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Showing {filteredUsers.length} of {users.length} users
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchUsers}
              className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            >
              <RefreshCw size={14} />
              Refresh
            </button>
            <Link
              to="/users/recycle-bin"
              className="flex items-center gap-2 text-sm text-rose-600 hover:text-rose-700"
            >
              <MoreVertical size={14} />
              View Deleted Users
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;
