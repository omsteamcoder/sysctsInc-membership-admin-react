"use client";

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
  Loader2
} from "lucide-react";
import toast from "react-hot-toast";

/* ------------------ SHARED HELPERS ------------------ */
const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: '2-digit',
        minute: '2-digit'
      })
    : "Unknown Date";

export default function UsersRecycleBin() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchDeletedUsers = async () => {
    try {
      setLoading(true);
      const res = await usersApi.getDeleted();
      setUsers(res);
    } catch (e) {
      toast.error("Failed to load deleted users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeletedUsers();
  }, []);

  const restoreUser = async (id) => {
    if (!window.confirm("Restore this user?")) return;
    try {
      setActionLoading(id);
      await usersApi.restore(id);
      toast.success("User restored successfully");
      fetchDeletedUsers();
    } catch {
      toast.error("Failed to restore user");
    } finally {
      setActionLoading(null);
    }
  };

  const hardDeleteUser = async (id) => {
    if (!window.confirm("⚠️ PERMANENT DELETE\nThis cannot be undone.\nContinue?")) return;
    try {
      setActionLoading(id);
      await usersApi.hardDelete(id);
      toast.success("User permanently removed");
      fetchDeletedUsers();
    } catch {
      toast.error("Failed to delete user");
    } finally {
      setActionLoading(null);
    }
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
    <div className="p-4 md:p-8 w-full mx-auto min-h-screen bg-transparent">
      {/* Header Section */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-rose-50 dark:bg-rose-900/20 rounded-2xl text-rose-600 dark:text-rose-400 shadow-sm border border-rose-100 dark:border-rose-800">
            <Trash2 size={28} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              User Recycle Bin
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              Soft-deleted users — restore or permanently remove
            </p>
          </div>
        </div>
      </div>

      {users.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 py-20 text-center shadow-sm">
          <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserX size={40} className="text-gray-300 dark:text-gray-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Clean Bin</h3>
          <p className="text-gray-500">No deleted users were found.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-[1.5rem] md:rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
          {/* Desktop Header */}
          <div className="hidden md:grid grid-cols-12 gap-4 px-8 py-5 bg-gray-50/50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
            <div className="col-span-5 text-xs font-black text-gray-400 uppercase tracking-widest">User Details</div>
            <div className="col-span-4 text-xs font-black text-gray-400 uppercase tracking-widest">Deletion Info</div>
            <div className="col-span-3 text-right text-xs font-black text-gray-400 uppercase tracking-widest">Actions</div>
          </div>

          <div className="divide-y divide-gray-50 dark:divide-gray-800">
            {users.map((u) => (
              <div key={u.id} className="group transition-colors hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                {/* Desktop View */}
                <div className="hidden md:grid grid-cols-12 gap-4 px-8 py-6 items-center">
                  <div className="col-span-5 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center text-white font-black shadow-md shrink-0">
                      {u.name?.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-gray-900 dark:text-white truncate">{u.name}</div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <Mail size={12} />
                        <span className="truncate">{u.email}</span>
                      </div>
                    </div>
                  </div>

                  <div className="col-span-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 font-medium">
                      <Calendar size={14} className="text-rose-500" />
                      {formatDate(u.deleted_at)}
                    </div>
                    <div className="text-[10px] text-gray-400 font-mono mt-1 uppercase tracking-tighter">ID: #{u.id}</div>
                  </div>

                  <div className="col-span-3 flex justify-end gap-2">
                    <button
                      onClick={() => restoreUser(u.id)}
                      disabled={actionLoading === u.id}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-black bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-xl hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 transition-all border border-emerald-100 dark:border-emerald-800/50"
                    >
                      {actionLoading === u.id ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />}
                      RESTORE
                    </button>
                    <button
                      onClick={() => hardDeleteUser(u.id)}
                      disabled={actionLoading === u.id}
                      className="p-2 text-rose-500 hover:bg-rose-600 hover:text-white rounded-xl border border-rose-100 dark:border-rose-900/30 transition-all"
                      title="Delete Permanently"
                    >
                      <AlertTriangle size={18} />
                    </button>
                  </div>
                </div>

                {/* Mobile View */}
                <div className="md:hidden p-5 flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gray-200 dark:bg-gray-800 flex items-center justify-center font-bold text-gray-500">
                      {u.name?.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-gray-900 dark:text-white truncate">{u.name}</div>
                      <div className="text-xs text-gray-500 truncate">{u.email}</div>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 dark:bg-gray-800/40 p-3 rounded-xl border border-gray-100 dark:border-gray-800/50">
                    <div className="text-[10px] text-gray-400 font-black uppercase mb-1">Deleted On</div>
                    <div className="text-xs text-gray-700 dark:text-gray-300 font-medium">{formatDate(u.deleted_at)}</div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => restoreUser(u.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-xl text-xs font-black border border-emerald-100 dark:border-emerald-800"
                    >
                      <RotateCcw size={14} /> RESTORE
                    </button>
                    <button
                      onClick={() => hardDeleteUser(u.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-3 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 rounded-xl text-xs font-black border border-rose-100 dark:border-rose-800"
                    >
                      <AlertTriangle size={14} /> DELETE
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}