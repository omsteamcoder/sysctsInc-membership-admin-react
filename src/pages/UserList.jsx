import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  UserPlus,
  Loader2,
  Filter,
  Upload,
  Users,
  Grid,
  List,
  Settings,
  X,
  ChevronDown,
  ArrowUpDown,
  RefreshCcw,
} from "lucide-react";
import { usersApi, rolesApi } from "../lib/api-client";
import UserCard from "../components/users/UserCard";
import UserListItem from "../components/users/UserListItem";
import { toast } from "react-hot-toast"; // Assuming toast usage

const UserList = () => {
  // --- State Management ---
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters & UI State
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [viewMode, setViewMode] = useState(
    () => localStorage.getItem("userListViewMode") || "list",
  );

  // --- Data Fetching ---
  const loadData = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);

      const [usersData, rolesData] = await Promise.all([
        usersApi.getAll(),
        rolesApi.getAll(),
      ]);

      setUsers(Array.isArray(usersData) ? usersData : []);
      setRoles(Array.isArray(rolesData) ? rolesData : []);
    } catch (err) {
      console.error("Initialization failed", err);
      toast.error("Failed to sync user data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    localStorage.setItem("userListViewMode", viewMode);
  }, [viewMode]);

  // --- Logic: Filtering & Sorting ---
  // Memoizing this prevents expensive recalculations on every re-render
  const filteredUsers = useMemo(() => {
    return users
      .filter((user) => {
        const searchStr = searchQuery.toLowerCase();
        const matchesSearch =
          !searchQuery ||
          [user.name, user.email, user.mobile, user.pan_number].some((field) =>
            field?.toLowerCase().includes(searchStr),
          );

        const matchesRole =
          roleFilter === "all" || user.role_name === roleFilter;
        const matchesStatus =
          statusFilter === "all" ||
          (statusFilter === "active" ? user.can_login : !user.can_login);

        return matchesSearch && matchesRole && matchesStatus;
      })
      .sort((a, b) => {
        const aVal = a[sortBy] ?? "";
        const bVal = b[sortBy] ?? "";
        const modifier = sortOrder === "asc" ? 1 : -1;

        return typeof aVal === "string"
          ? aVal.localeCompare(bVal) * modifier
          : (aVal - bVal) * modifier;
      });
  }, [users, searchQuery, roleFilter, statusFilter, sortBy, sortOrder]);

  // --- Handlers ---
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const handleBulkUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      setRefreshing(true);
      await usersApi.bulkCreate(formData);
      toast.success("Bulk import processing...");
      loadData(true);
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      e.target.value = "";
      setRefreshing(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setRoleFilter("all");
    setStatusFilter("all");
    setShowAdvancedFilters(false);
  };

  // --- Sub-components ---
  const SortButton = ({ field, label }) => (
    <button
      onClick={() => handleSort(field)}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
        sortBy === field
          ? "bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-900/40 dark:border-indigo-800 dark:text-indigo-300"
          : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400"
      }`}
    >
      {label}
      {sortBy === field ? (
        <ArrowUpDown
          size={12}
          className={
            sortOrder === "desc" ? "rotate-180 transition-transform" : ""
          }
        />
      ) : (
        <div className="w-3" />
      )}
    </button>
  );

  if (loading)
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Preparing your directory...</p>
      </div>
    );

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 ">
      {/* --- Section 1: Header --- */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-600 rounded-2xl text-white shadow-xl shadow-indigo-200 dark:shadow-none">
              <Users size={28} />
            </div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              User Management
            </h1>
          </div>
          <p className="text-gray-500 dark:text-gray-400 font-medium flex items-center gap-2">
            Total {users.length} members
            <span className="inline-block w-1 h-1 bg-gray-300 rounded-full" />
            <span className="text-indigo-600 dark:text-indigo-400">
              {filteredUsers.length} matched
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* View Toggle */}
          <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl border border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-all ${viewMode === "list" ? "bg-white dark:bg-gray-700 shadow-sm text-indigo-600" : "text-gray-500"}`}
            >
              <List size={18} />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${viewMode === "grid" ? "bg-white dark:bg-gray-700 shadow-sm text-indigo-600" : "text-gray-500"}`}
            >
              <Grid size={18} />
            </button>
          </div>

          <button
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="p-3 text-gray-500 hover:text-indigo-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
          >
            <RefreshCcw
              size={20}
              className={refreshing ? "animate-spin" : ""}
            />
          </button>

          <label className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-4 py-2.5 rounded-xl font-bold cursor-pointer hover:border-indigo-300 transition-all active:scale-95 shadow-sm">
            <Upload size={18} className="text-indigo-500" />
            <span className="text-sm">Import</span>
            <input
              type="file"
              className="hidden"
              accept=".csv, .xlsx"
              onChange={handleBulkUpload}
            />
          </label>

          <Link
            to="/edit-user/new"
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-100 dark:shadow-none transition-all active:scale-95"
          >
            <UserPlus size={18} />
            <span className="text-sm">Add User</span>
          </Link>
        </div>
      </header>

      {/* --- Section 2: Filter Bar --- */}
      <section className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-2 shadow-sm">
        <div className="flex flex-col md:flex-row gap-2">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search by name, email, or ID..."
              className="w-full pl-11 pr-4 py-3 bg-transparent border-none focus:ring-0 text-sm font-medium"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="h-8 w-px bg-gray-100 dark:bg-gray-800 hidden md:block self-center" />

          {/* Quick Selects */}
          <div className="flex items-center gap-2 p-2">
            <select
              className="bg-gray-50 dark:bg-gray-800 border-none rounded-lg py-1.5 pl-3 pr-8 text-xs font-bold focus:ring-2 focus:ring-indigo-500"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="all">All Roles</option>
              {roles.map((r) => (
                <option key={r.id} value={r.name}>
                  {r.name}
                </option>
              ))}
            </select>

            <select
              className="bg-gray-50 dark:bg-gray-800 border-none rounded-lg py-1.5 pl-3 pr-8 text-xs font-bold focus:ring-2 focus:ring-indigo-500"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`p-2 rounded-lg transition-colors ${showAdvancedFilters ? "bg-indigo-600 text-white" : "bg-gray-50 dark:bg-gray-800 text-gray-500 hover:bg-gray-100"}`}
            >
              <Settings size={18} />
            </button>
          </div>
        </div>

        {/* Advanced Sort Options */}
        {showAdvancedFilters && (
          <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex flex-wrap gap-2 animate-in slide-in-from-top-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-2 self-center">
              Sort By:
            </span>
            <SortButton field="name" label="Name" />
            <SortButton field="email" label="Email" />
            <SortButton field="role_name" label="Role" />
            <SortButton field="created_at" label="Date Joined" />
            <SortButton field="login_count" label="Usage" />

            {(searchQuery ||
              roleFilter !== "all" ||
              statusFilter !== "all") && (
              <button
                onClick={clearFilters}
                className="ml-auto text-xs font-bold text-rose-500 hover:text-rose-600 flex items-center gap-1"
              >
                Reset All <X size={14} />
              </button>
            )}
          </div>
        )}
      </section>

      {/* --- Section 3: Content --- */}
      <main>
        {filteredUsers.length > 0 ? (
          viewMode === "grid" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredUsers.map((user) => (
                <UserCard
                  key={user.id}
                  user={user}
                  isSelf={user.id === 1} // Update logic as needed
                  onRefresh={() => loadData(true)}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                {/* Table Head */}
                <div className="grid grid-cols-12 gap-4 p-4 bg-gray-50/50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800 min-w-[800px]">
                  <div className="col-span-4 text-xs font-bold text-gray-400 uppercase">
                    User Identity
                  </div>
                  <div className="col-span-3 text-xs font-bold text-gray-400 uppercase">
                    Role & Permissions
                  </div>
                  <div className="col-span-2 text-xs font-bold text-gray-400 uppercase">
                    Status
                  </div>
                  <div className="col-span-2 text-xs font-bold text-gray-400 uppercase">
                    Activity
                  </div>
                  <div className="col-span-1 text-right text-xs font-bold text-gray-400 uppercase">
                    Actions
                  </div>
                </div>
                {/* Table Body */}
                <div className="divide-y divide-gray-100 dark:divide-gray-800 min-w-[800px]">
                  {filteredUsers.map((user) => (
                    <UserListItem
                      key={user.id}
                      user={user}
                      isSelf={user.id === 1}
                      onRefresh={() => loadData(true)}
                    />
                  ))}
                </div>
              </div>
            </div>
          )
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-20 bg-gray-50/50 dark:bg-gray-900/50 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-800">
            <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
              <Search className="text-gray-400" size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              No results found
            </h3>
            <p className="text-gray-500 mt-1">
              Try adjusting your search or filters to find what you're looking
              for.
            </p>
            <button
              onClick={clearFilters}
              className="mt-6 px-6 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold hover:shadow-md transition-all"
            >
              Clear all filters
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default UserList;
