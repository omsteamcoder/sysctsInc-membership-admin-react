import React, { useEffect, useState } from "react";
import { usersApi } from "../../lib/api-client";
import {
  Trash2,
  RotateCcw,
  AlertTriangle,
  UserX,
  Mail,
  Calendar,
  Shield,
  Loader2,
  Search,
  Filter,
  UserCheck,
  Eye,
  MoreVertical,
  ChevronLeft,
  Download,
  CheckCircle,
  X,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { Link } from "react-router-dom";

const formatDate = (d) => {
  if (!d) return "Unknown";
  const date = new Date(d);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0)
    return (
      "Today " +
      date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  if (diffDays === 1) return "Yesterday";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function UsersRecycleBin() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUsers, setSelectedUsers] = useState(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [dateFilter, setDateFilter] = useState("all");

  const fetchDeletedUsers = async () => {
    try {
      setLoading(true);
      const res = await usersApi.getDeleted();
      setUsers(res);
      setFilteredUsers(res);
    } catch (e) {
      toast.error("Failed to load deleted users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeletedUsers();
  }, []);

  // Filter users
  useEffect(() => {
    let filtered = users;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (user) =>
          user.name?.toLowerCase().includes(query) ||
          user.email?.toLowerCase().includes(query) ||
          user.id?.toString().includes(query),
      );
    }

    // Date filter
    if (dateFilter !== "all") {
      const now = new Date();
      filtered = filtered.filter((user) => {
        if (!user.deleted_at) return false;
        const deletedDate = new Date(user.deleted_at);
        const diffDays = Math.floor(
          (now - deletedDate) / (1000 * 60 * 60 * 24),
        );

        switch (dateFilter) {
          case "today":
            return diffDays === 0;
          case "week":
            return diffDays <= 7;
          case "month":
            return diffDays <= 30;
          default:
            return true;
        }
      });
    }

    setFilteredUsers(filtered);
  }, [searchQuery, dateFilter, users]);

  const restoreUser = async (id) => {
    if (!window.confirm("Restore this user?")) return;
    try {
      setActionLoading(id);
      await usersApi.restore(id);
      toast.success("User restored successfully");
      fetchDeletedUsers();
      setSelectedUsers((prev) => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    } catch {
      toast.error("Failed to restore user");
    } finally {
      setActionLoading(null);
    }
  };

  const hardDeleteUser = async (id) => {
    if (
      !window.confirm("⚠️ PERMANENT DELETE\nThis cannot be undone.\nContinue?")
    )
      return;
    try {
      setActionLoading(id);
      await usersApi.hardDelete(id);
      toast.success("User permanently removed");
      fetchDeletedUsers();
      setSelectedUsers((prev) => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    } catch {
      toast.error("Failed to delete user");
    } finally {
      setActionLoading(null);
    }
  };

  const bulkRestore = async () => {
    if (selectedUsers.size === 0) {
      toast.error("No users selected");
      return;
    }

    if (!window.confirm(`Restore ${selectedUsers.size} users?`)) return;

    try {
      setActionLoading("bulk");
      await Promise.all(
        Array.from(selectedUsers).map((id) => usersApi.restore(id)),
      );
      toast.success(`${selectedUsers.size} users restored`);
      fetchDeletedUsers();
      setSelectedUsers(new Set());
    } catch {
      toast.error("Failed to restore users");
    } finally {
      setActionLoading(null);
    }
  };

  const bulkDelete = async () => {
    if (selectedUsers.size === 0) {
      toast.error("No users selected");
      return;
    }

    if (
      !window.confirm(
        `⚠️ PERMANENTLY DELETE ${selectedUsers.size} USERS?\nThis action cannot be undone!`,
      )
    )
      return;

    try {
      setActionLoading("bulk-delete");
      await Promise.all(
        Array.from(selectedUsers).map((id) => usersApi.hardDelete(id)),
      );
      toast.success(`${selectedUsers.size} users permanently deleted`);
      fetchDeletedUsers();
      setSelectedUsers(new Set());
    } catch {
      toast.error("Failed to delete users");
    } finally {
      setActionLoading(null);
    }
  };

  const toggleUserSelection = (id) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedUsers(newSelected);
  };

  const selectAll = () => {
    if (selectedUsers.size === filteredUsers.length) {
      setSelectedUsers(new Set());
    } else {
      setSelectedUsers(new Set(filteredUsers.map((user) => user.id)));
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setDateFilter("all");
    setShowFilters(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-2" />
        <p className="font-medium">Loading recycle bin…</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 w-full mx-auto min-h-screen bg-transparent">
      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            to="/manage-users"
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            <ChevronLeft size={20} />
          </Link>
          <div className="p-3.5 bg-rose-50 dark:bg-rose-900/20 rounded-2xl text-rose-600 dark:text-rose-400">
            <Trash2 size={28} />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-gray-900 dark:text-white">
              User Recycle Bin
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {users.length} deleted users • {filteredUsers.length} filtered
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="p-2.5 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-600 dark:text-gray-400"
          >
            <Filter size={18} />
          </button>
          <button
            onClick={fetchDeletedUsers}
            className="p-2.5 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-600 dark:text-gray-400"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedUsers.size > 0 && (
        <div className="bg-gradient-to-r from-rose-50 to-orange-50 dark:from-gray-800 dark:to-gray-900 border border-rose-100 dark:border-gray-700 rounded-2xl p-4 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center">
                <AlertTriangle
                  size={16}
                  className="text-rose-600 dark:text-rose-400"
                />
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">
                  {selectedUsers.size} user{selectedUsers.size !== 1 ? "s" : ""}{" "}
                  selected
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Permanent actions available
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={bulkRestore}
                disabled={actionLoading === "bulk"}
                className="px-4 py-2 bg-emerald-500 text-white rounded-lg font-medium text-sm hover:bg-emerald-600 disabled:opacity-50"
              >
                {actionLoading === "bulk" ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  "Restore All"
                )}
              </button>
              <button
                onClick={bulkDelete}
                disabled={actionLoading === "bulk-delete"}
                className="px-4 py-2 bg-rose-500 text-white rounded-lg font-medium text-sm hover:bg-rose-600 disabled:opacity-50"
              >
                {actionLoading === "bulk-delete" ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  "Delete All"
                )}
              </button>
              <button
                onClick={() => setSelectedUsers(new Set())}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium text-sm"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      {showFilters && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 mb-6 border border-gray-200 dark:border-gray-700">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search deleted users..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl py-2.5 px-3 text-gray-900 dark:text-white"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
              </select>

              <button
                onClick={clearFilters}
                className="px-4 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-medium"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-black text-gray-900 dark:text-white">
            {users.length}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Total Deleted
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {
              users.filter(
                (u) =>
                  new Date(u.deleted_at) >
                  new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
              ).length
            }
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Deleted This Week
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
            {Math.round((users.length / (users.length || 1)) * 100)}%
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Of Total Users
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400">
            {selectedUsers.size}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Selected
          </div>
        </div>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 py-20 text-center">
          <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserX size={40} className="text-gray-300 dark:text-gray-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            Empty Bin
          </h3>
          <p className="text-gray-500">No deleted users found</p>
          {searchQuery && (
            <button
              onClick={clearFilters}
              className="mt-4 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
          {/* Desktop Header */}
          <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50/50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
            <div className="col-span-1">
              <input
                type="checkbox"
                checked={
                  selectedUsers.size === filteredUsers.length &&
                  filteredUsers.length > 0
                }
                onChange={selectAll}
                className="w-4 h-4 text-indigo-600 rounded"
              />
            </div>
            <div className="col-span-5 text-xs font-bold uppercase tracking-wider text-gray-400">
              User Details
            </div>
            <div className="col-span-3 text-xs font-bold uppercase tracking-wider text-gray-400">
              Deletion Info
            </div>
            <div className="col-span-3 text-right text-xs font-bold uppercase tracking-wider text-gray-400">
              Actions
            </div>
          </div>

          <div className="divide-y divide-gray-50 dark:divide-gray-800">
            {filteredUsers.map((u) => (
              <div
                key={u.id}
                className="group hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors"
              >
                {/* Desktop View */}
                <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 items-center">
                  <div className="col-span-1">
                    <input
                      type="checkbox"
                      checked={selectedUsers.has(u.id)}
                      onChange={() => toggleUserSelection(u.id)}
                      className="w-4 h-4 text-indigo-600 rounded"
                    />
                  </div>

                  <div className="col-span-5 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center text-white font-bold">
                      {u.name?.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-gray-900 dark:text-white truncate">
                        {u.name}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <Mail size={12} />
                        <span className="truncate">{u.email}</span>
                      </div>
                      <div className="text-[10px] text-gray-400 font-mono mt-0.5">
                        ID: #{u.id}
                      </div>
                    </div>
                  </div>

                  <div className="col-span-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 font-medium">
                      <Calendar size={14} className="text-rose-500" />
                      {formatDate(u.deleted_at)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {u.deleted_by
                        ? `Deleted by: ${u.deleted_by}`
                        : "Auto-deleted"}
                    </div>
                  </div>

                  <div className="col-span-3 flex justify-end gap-2">
                    <button
                      onClick={() => restoreUser(u.id)}
                      disabled={actionLoading === u.id}
                      className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-lg hover:bg-emerald-600 hover:text-white transition-colors disabled:opacity-50"
                    >
                      {actionLoading === u.id ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <RotateCcw size={12} />
                      )}
                      Restore
                    </button>
                    <button
                      onClick={() => hardDeleteUser(u.id)}
                      disabled={actionLoading === u.id}
                      className="p-1.5 text-rose-500 hover:bg-rose-600 hover:text-white rounded-lg border border-rose-100 dark:border-rose-900/30 transition-colors disabled:opacity-50"
                      title="Delete Permanently"
                    >
                      <AlertTriangle size={16} />
                    </button>
                  </div>
                </div>

                {/* Mobile View */}
                <div className="md:hidden p-4">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedUsers.has(u.id)}
                        onChange={() => toggleUserSelection(u.id)}
                        className="w-5 h-5 text-indigo-600 rounded"
                      />
                      <div className="w-10 h-10 rounded-xl bg-gray-200 dark:bg-gray-800 flex items-center justify-center font-bold">
                        {u.name?.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-gray-900 dark:text-white truncate">
                          {u.name}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {u.email}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pl-8">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      <Calendar
                        size={12}
                        className="inline mr-2 text-rose-500"
                      />
                      {formatDate(u.deleted_at)}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => restoreUser(u.id)}
                        disabled={actionLoading === u.id}
                        className="flex-1 flex items-center justify-center gap-2 py-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-lg text-xs font-bold disabled:opacity-50"
                      >
                        {actionLoading === u.id ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <>
                            <RotateCcw size={12} />
                            Restore
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => hardDeleteUser(u.id)}
                        disabled={actionLoading === u.id}
                        className="flex-1 flex items-center justify-center gap-2 py-2 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 rounded-lg text-xs font-bold disabled:opacity-50"
                      >
                        <AlertTriangle size={12} />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
        <p>Deleted users are automatically removed after 30 days</p>
        <p className="text-xs mt-1">
          Currently showing {filteredUsers.length} of {users.length} deleted
          users
        </p>
      </div>
    </div>
  );
}
