import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Edit3,
  Ban,
  UserCheck,
  Mail,
  Shield,
  Calendar,
  Trash2,
  KeyRound,
} from "lucide-react";
import { usersApi } from "../../lib/api-client";
import { toast } from "react-hot-toast";
/* ------------------ SHARED HELPERS ------------------ */

const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Never";

const StatusBadge = ({ canLogin }) => (
  <span
    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
      canLogin
        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
        : "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400"
    }`}
  >
    {canLogin ? "ACTIVE" : "LOCKED"}
  </span>
);

/* ------------------ MAIN COMPONENT ------------------ */

export default function UserListItem({ user, isSelf, onRefresh }) {
  const [loading, setLoading] = useState(false);

  const handleSoftDelete = async () => {
    if (!window.confirm(`Move ${user.name} to recycle bin?`)) return;

    try {
      setLoading(true);
      await usersApi.softDelete(user.id); // soft delete
      toast.success("User moved to recycle bin");
      onRefresh();
    } catch {
      toast.error("Failed to delete user");
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async () => {
    if (isSelf) return;
    setLoading(true);
    try {
      user.can_login
        ? await usersApi.disableUser(user.id)
        : await usersApi.enableUser(user.id, "Temp123!");
      onRefresh();
    } finally {
      setLoading(false);
    }
  };

  const sendLegacyLogin = async () => {
    if (!window.confirm(`Send login details to ${user.email}?`)) return;
    await usersApi.sendLegacyLogin(user.id);
  };

  return (
    <>
      {/* ================= ADMIN MOBILE CARD (INDIGO/GRAY OPTIMIZED) ================= */}
      <div className="md:hidden p-4 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 hover:bg-gray-50/50 dark:hover:bg-gray-800/40 transition-colors">
        <div className="flex items-start justify-between gap-3">
          {/* 1. Primary User Info */}
          <div className="flex flex-col gap-2.5 min-w-0 flex-1">
            <div className="flex items-center gap-3">
              {/* Avatar - Matches Desktop Indigo/Purple Gradient */}
              <div className="shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                {user.name?.charAt(0)}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                    {user.name}
                  </h4>
                  {isSelf && (
                    <span className="text-[10px] font-medium text-blue-600 bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded">
                      YOU
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-400 font-mono mt-0.5">
                  #{user.id}
                </div>
              </div>
            </div>

            {/* 2. Admin Metadata Grid (Contact & Role) */}
            <div className="grid grid-cols-1 gap-1.5 mt-1">
              <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                <Mail size={13} className="text-gray-400 shrink-0" />
                <span className="truncate">{user.email}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                <Shield size={13} className="text-indigo-500 shrink-0" />
                <span className="font-medium">
                  {user.role_name || "Member"}
                </span>
              </div>
            </div>

            {/* 3. Status & Activity Summary */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-50 dark:border-gray-800/50">
              <StatusBadge canLogin={user.can_login} />
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-gray-400 uppercase font-medium">
                  Last Login
                </span>
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  {formatDate(user.last_login_at)}
                </span>
              </div>
            </div>
          </div>

          {/* 4. Action Sidebar - Clean Admin Buttons */}
          <div className="flex flex-col gap-1 shrink-0 bg-gray-50/50 dark:bg-gray-800/30 p-1 rounded-lg border border-gray-100 dark:border-gray-700/50">
            <Link
              to={`/edit-user/${user.id}`}
              className="p-2 rounded-md text-gray-500 hover:text-indigo-600 hover:bg-white dark:hover:bg-gray-800 shadow-sm transition-all"
              title="Edit User"
            >
              <Edit3 size={16} />
            </Link>
            <button
              onClick={handleSoftDelete}
              className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20"
            >
              <Trash2 size={16} />
            </button>
            {!isSelf && (
              <button
                onClick={toggleStatus}
                disabled={loading}
                className={`p-2 rounded-md transition-all shadow-sm bg-white dark:bg-gray-800 ${
                  user.can_login
                    ? "text-rose-500 hover:bg-rose-50"
                    : "text-emerald-500 hover:bg-emerald-50"
                }`}
                title={user.can_login ? "Suspend Access" : "Grant Access"}
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : user.can_login ? (
                  <Ban size={16} />
                ) : (
                  <UserCheck size={16} />
                )}
              </button>
            )}

            {user.legacy_user_flag && !isSelf && (
              <button
                onClick={sendLegacyLogin}
                className="p-2 rounded-md text-indigo-600 hover:bg-white dark:hover:bg-gray-800 shadow-sm transition-all"
                title="Resend Credentials"
              >
                <KeyRound size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
      {/* ================= DESKTOP ROW ================= */}
      <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/40">
        {/* User */}
        <div className="col-span-3 flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
            {user.name?.charAt(0)}
          </div>
          <div className="min-w-0">
            <div className="font-semibold truncate">{user.name}</div>
            <div className="text-xs text-gray-400">#{user.id}</div>
          </div>
        </div>

        {/* Contact */}
        <div className="col-span-2 text-xs text-gray-600 dark:text-gray-400 truncate">
          {user.email}
        </div>

        {/* Role */}
        <div className="col-span-2 flex items-center gap-2">
          <Shield size={14} className="text-indigo-500" />
          <span className="text-sm font-medium">
            {user.role_name || "Member"}
          </span>
        </div>

        {/* Status */}
        <div className="col-span-2">
          <StatusBadge canLogin={user.can_login} />
        </div>

        {/* Last Active */}
        <div className="col-span-2 text-xs text-gray-500">
          {formatDate(user.last_login_at)}
        </div>

        {/* Actions */}
        <div className="col-span-1 flex items-center justify-end gap-1">
          <Link
            to={`/edit-user/${user.id}`}
            className="p-2 rounded-lg text-gray-500 hover:text-indigo-600 hover:bg-indigo-50"
          >
            <Edit3 size={16} />
          </Link>
          <button
            onClick={handleSoftDelete}
            className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20"
          >
            <Trash2 size={16} />
          </button>
          {!isSelf && (
            <button
              onClick={toggleStatus}
              className={`p-2 rounded-lg ${
                user.can_login
                  ? "text-rose-500 hover:bg-rose-50"
                  : "text-emerald-500 hover:bg-emerald-50"
              }`}
            >
              {user.can_login ? <Ban size={16} /> : <UserCheck size={16} />}
            </button>
          )}

          {user.legacy_user_flag && !isSelf && (
            <button
              onClick={sendLegacyLogin}
              className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-50"
            >
              <KeyRound size={16} />
            </button>
          )}
        </div>
      </div>
    </>
  );
}
