import React, { useState, useEffect, useCallback } from "react";
import { usersApi, rolesApi } from "../lib/api-client";
import UserCard from "../components/users/UserCard";
import UserListItem from "../components/users/UserListItem"; // New component for list view
import {
  Search,
  UserPlus,
  Loader2,
  Filter,
  Users,
  Grid,
  List,
  Settings,
  MoreVertical,
  Trash2Icon,
} from "lucide-react";
import { Link } from "react-router-dom";

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [viewMode, setViewMode] = useState(() => {
    // Load view preference from localStorage or default to 'list'
    const savedView = localStorage.getItem("userListViewMode");
    return savedView || "list";
  });
  const [roles, setRoles] = useState([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  // Load view preference on mount
  useEffect(() => {
    const savedView = localStorage.getItem("userListViewMode");
    if (savedView) {
      setViewMode(savedView);
    }
  }, []);

  // Save view preference when changed
  useEffect(() => {
    localStorage.setItem("userListViewMode", viewMode);
  }, [viewMode]);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await usersApi.getAll();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load users", err);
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

  // Filter and sort users
  const filteredUsers = users
    .filter((user) => {
      const matchesSearch =
        user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.mobile?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.pan_number?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRole = roleFilter === "all" || user.role_name === roleFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && user.can_login) ||
        (statusFilter === "inactive" && !user.can_login);

      return matchesSearch && matchesRole && matchesStatus;
    })
    .sort((a, b) => {
      let aValue = a[sortBy] || "";
      let bValue = b[sortBy] || "";

      // Handle string comparison
      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortOrder === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      // Handle number comparison
      return sortOrder === "asc" ? aValue - bValue : bValue - aValue;
    });

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
  };

  const handleSortChange = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setRoleFilter("all");
    setStatusFilter("all");
    setSortBy("name");
    setSortOrder("asc");
    setShowAdvancedFilters(false);
  };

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
    <div className="w-full mx-auto p-4 sm:p-6 space-y-6">
      <div className="space-y-6">
        {/* Header */}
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
                {users.length} users • {filteredUsers.length} filtered
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Link
  to="/users/recycle-bin"
  className="text-rose-600 hover:text-rose-700 text-sm font-semibold"
>
  <Trash2Icon size={18} /> <span className="hidden sm:inline">Recycle Bin</span>
</Link>
            <div className="flex flex-1 sm:flex-none items-center bg-white dark:bg-gray-800 rounded-xl p-1 border border-gray-200 dark:border-gray-700 shadow-sm">
              <button
                onClick={() => handleViewModeChange("list")}
                className={`flex-1 sm:flex-none p-2 rounded-lg transition-all flex justify-center ${
                  viewMode === "list"
                    ? "bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                }`}
              >
                <List size={18} />
              </button>
              <button
                onClick={() => handleViewModeChange("grid")}
                className={`flex-1 sm:flex-none p-2 rounded-lg transition-all flex justify-center ${
                  viewMode === "grid"
                    ? "bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                }`}
              >
                <Grid size={18} />
              </button>
            </div>

            <Link
              to="/edit-user/new"
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2.5 rounded-xl font-bold shadow-md hover:opacity-90 transition-all active:scale-95 text-sm sm:text-base"
            >
              <UserPlus size={18} />
              <span>Add User</span>
            </Link>
          </div>
        </div>

        {/* Main Filter Bar */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-3 sm:p-4 shadow-sm">
          <div className="flex flex-col lg:flex-row gap-3">
            {/* Search - Full width on mobile */}
            <div className="flex-1 relative group">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors"
                size={18}
              />
              <input
                type="text"
                placeholder="Search users..."
                className="w-full pl-11 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white border-none rounded-xl focus:ring-2 focus:ring-indigo-500 font-medium transition-all text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Quick Filters - Optimized 3-column row on mobile */}
            <div className="grid grid-cols-3 lg:flex gap-2">
              {/* Role Select */}
              <div className="relative flex items-center bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-transparent focus-within:ring-2 focus-within:ring-indigo-500 overflow-hidden">
                <select
                  className="w-full bg-transparent border-none py-2.5 pl-3 pr-2 focus:ring-0 font-bold text-[11px] sm:text-sm text-gray-700 dark:text-gray-200 appearance-none cursor-pointer"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <option value="all" className="dark:bg-gray-800">
                    Roles
                  </option>
                  {roles.map((role) => (
                    <option
                      key={role.id}
                      value={role.name}
                      className="dark:bg-gray-800"
                    >
                      {role.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Select */}
              <div className="relative flex items-center bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-transparent focus-within:ring-2 focus-within:ring-indigo-500 overflow-hidden">
                <select
                  className="w-full bg-transparent border-none py-2.5 pl-3 pr-2 focus:ring-0 font-bold text-[11px] sm:text-sm text-gray-700 dark:text-gray-200 appearance-none cursor-pointer"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all" className="dark:bg-gray-800">
                    Status
                  </option>
                  <option value="active" className="dark:bg-gray-800">
                    Active
                  </option>
                  <option value="inactive" className="dark:bg-gray-800">
                    Inactive
                  </option>
                </select>
              </div>

              {/* Advanced Filters Toggle */}
              <button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-bold text-[11px] sm:text-sm transition-all border border-transparent ${
                  showAdvancedFilters
                    ? "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300"
                    : "bg-gray-50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Settings size={14} className="sm:size-4" />
                <span>Sort</span>
              </button>
            </div>
          </div>

          {/* Clear Filters - Compact */}
          {(searchQuery || roleFilter !== "all" || statusFilter !== "all") && (
            <div className="flex justify-end mt-2">
              <button
                onClick={clearFilters}
                className="text-[11px] sm:text-xs text-rose-500 font-bold hover:underline px-2 py-1"
              >
                Reset All Filters
              </button>
            </div>
          )}

          {/* Advanced Filters & Sort */}
          {showAdvancedFilters && (
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 animate-in fade-in slide-in-from-top-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] uppercase tracking-wider font-bold text-gray-400 dark:text-gray-500 mr-2">
                  Sort By
                </span>
                <div className="flex flex-wrap gap-2">
                  {["name", "email", "role_name", "created_at"].map((field) => (
                    <SortButton
                      key={field}
                      field={field}
                      className="text-xs px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-300"
                    >
                      {field.replace("_", " ")}
                    </SortButton>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      {/* Results Header - Improved for Mobile */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400">
            Showing{" "}
            <span className="text-gray-900 dark:text-white">
              {filteredUsers.length}
            </span>{" "}
            of {users.length} users
          </span>
          {filteredUsers.length !== users.length && (
            <span className="text-[10px] sm:text-xs px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-full font-bold">
              Filtered
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-[11px] sm:text-sm text-gray-500 border-l sm:border-none pl-3 sm:pl-0 border-gray-200 dark:border-gray-700">
          <span className="hidden xs:inline">View:</span>
          <span className="font-bold capitalize text-indigo-600 dark:text-indigo-400">
            {viewMode} view
          </span>
        </div>
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 md:py-32">
          <div className="relative">
            <div className="w-12 h-12 md:w-16 md:h-16 border-4 border-indigo-100 dark:border-indigo-900/50 rounded-full"></div>
            <div className="absolute top-0 left-0 w-12 h-12 md:w-16 md:h-16 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
          </div>
          <p className="mt-4 text-sm md:text-base text-gray-400 font-medium animate-pulse">
            Syncing user data...
          </p>
        </div>
      ) : (
        <>
          {/* Grid View - Mobile 2-column layout */}
          {viewMode === "grid" && (
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
              {filteredUsers.map((user) => (
                <UserCard
                  key={user.id}
                  user={user}
                  isSelf={user.id === 1}
                  onRefresh={fetchUsers}
                />
              ))}
            </div>
          )}

{/* LIST VIEW */}
{viewMode === "list" && (
  <>
    {/* MOBILE LIST (no table, no scroll) */}
    <div className="md:hidden space-y-2">
      {filteredUsers.map((user) => (
        <UserListItem
          key={user.id}
          user={user}
          isSelf={user.id === 1}
          onRefresh={fetchUsers}
        />
      ))}
    </div>

    {/* DESKTOP TABLE */}
    <div className="hidden md:block bg-white dark:bg-gray-800/40 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden shadow-sm">
      {/* Table Header */}
      <div className="grid grid-cols-12 gap-4 p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/20">
        <div className="col-span-3 text-xs font-bold uppercase tracking-wider text-gray-400">
          User
        </div>
        <div className="col-span-2 text-xs font-bold uppercase tracking-wider text-gray-400">
          Contact
        </div>
        <div className="col-span-2 text-xs font-bold uppercase tracking-wider text-gray-400">
          Role
        </div>
        <div className="col-span-2 text-xs font-bold uppercase tracking-wider text-gray-400">
          Status
        </div>
        <div className="col-span-2 text-xs font-bold uppercase tracking-wider text-gray-400">
          Last Active
        </div>
        <div className="col-span-1 text-xs font-bold uppercase tracking-wider text-gray-400 text-right">
          Actions
        </div>
      </div>

      {/* Rows */}
      <div className="divide-y divide-gray-100 dark:divide-gray-700">
        {filteredUsers.map((user) => (
          <UserListItem
            key={user.id}
            user={user}
            isSelf={user.id === 1}
            onRefresh={fetchUsers}
          />
        ))}
      </div>
    </div>
  </>
)}


          {/* Empty State - Better padding and font sizes */}
          {filteredUsers.length === 0 && (
            <div className="text-center py-12 md:py-20 bg-gray-50/30 dark:bg-gray-900/20 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-800 mx-1">
              <div className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                <Users className="text-gray-300 dark:text-gray-600" size={28} />
              </div>
              <h3 className="text-base md:text-lg font-bold text-gray-600 dark:text-gray-300 mb-2">
                No users found
              </h3>
              <p className="text-xs md:text-sm text-gray-400 mb-6 max-w-[250px] md:max-w-md mx-auto">
                {searchQuery || roleFilter !== "all" || statusFilter !== "all"
                  ? "We couldn't find any users matching your current filters."
                  : "Start by adding your first user to the system."}
              </p>
              {(searchQuery ||
                roleFilter !== "all" ||
                statusFilter !== "all") && (
                <button
                  onClick={clearFilters}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 dark:shadow-none transition-all active:scale-95"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default UserList;
