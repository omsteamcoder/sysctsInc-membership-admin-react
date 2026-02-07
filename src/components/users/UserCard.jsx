import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Shield,
  Edit3,
  Mail,
  Send,
  Loader2,
  Sparkles,
  Phone,
  Eye,
  EyeOff,
  Star,
  CheckCircle,
  MoreVertical,
} from "lucide-react";
import { usersApi } from "../../lib/api-client";
import { toast } from "react-hot-toast";

const UserCard = ({ user, isSelf, onRefresh, isSelected, onSelect }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const formatDate = (date) => {
    if (!date) return "Never";
    const d = new Date(date);
    const now = new Date();
    const diffMs = now - d;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const toggleLegacy = async (e) => {
    e.stopPropagation();
    try {
      setActionLoading("legacy");
      await usersApi.setLegacyFlag(user.id, !user.legacy_user_flag);
      toast.success(
        `Legacy ${!user.legacy_user_flag ? "enabled" : "disabled"}`,
      );
      onRefresh();
    } catch (err) {
      toast.error("Update failed");
    } finally {
      setActionLoading(null);
    }
  };

  const sendMagicLink = async (e) => {
    e.stopPropagation();
    try {
      setActionLoading("magic");
      await usersApi.sendLegacyLogin(user.id);
      toast.success("Login email sent!");
    } catch (err) {
      toast.error("Failed to send email");
    } finally {
      setActionLoading(null);
    }
  };

  const toggleStatus = async (e) => {
    e.stopPropagation();
    if (isSelf) {
      toast.error("Cannot modify your own status");
      return;
    }

    try {
      setActionLoading("status");
      if (user.can_login) {
        await usersApi.disableUser(user.id);
        toast.success("User deactivated");
      } else {
        await usersApi.enableUser(user.id, "Temp123!");
        toast.success("User activated");
      }
      onRefresh();
    } catch (err) {
      toast.error("Status update failed");
    } finally {
      setActionLoading(null);
    }
  };

  const quickView = (e) => {
    e.stopPropagation();
    setShowDetails(!showDetails);
  };

  return (
    <div
      className={`group relative bg-white dark:bg-gray-900 rounded-2xl p-3 sm:p-4 border transition-all duration-300 shadow-sm hover:shadow-xl flex flex-col h-full cursor-pointer
        ${isSelected ? "ring-2 ring-indigo-500 border-indigo-300" : "border-gray-100 dark:border-gray-800 hover:border-indigo-500/50"}
        ${user.can_login ? "" : "opacity-90"}
      `}
      onClick={() => onSelect && onSelect(user.id)}
    >
      {/* Selection Indicator */}
      {onSelect && (
        <div className="absolute top-3 right-3 z-10">
          <div
            className={`w-5 h-5 rounded border flex items-center justify-center transition-all
            ${isSelected ? "bg-indigo-600 border-indigo-600" : "bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"}`}
          >
            {isSelected && <CheckCircle size={12} className="text-white" />}
          </div>
        </div>
      )}

      {/* Status Glow Indicator - Reduced blur for mobile performance */}
      <div
        className={`absolute -right-3 -top-3 w-12 h-12 rounded-full blur-lg opacity-10 transition-opacity
        ${user.can_login ? "bg-emerald-500" : "bg-rose-500"}`}
      />

      {/* Header Section */}
      <div className="flex items-start gap-3 mb-4 min-w-0">
        <div className="relative shrink-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white text-base sm:text-lg font-black shadow-lg">
            {user.name?.charAt(0) || "U"}
          </div>
          <div
            className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-gray-900
            ${user.can_login ? "bg-emerald-500" : "bg-rose-500"}`}
          />
          {user.legacy_user_flag && (
            <div className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-amber-500 border-2 border-white dark:border-gray-900 flex items-center justify-center">
              <Star size={8} className="text-white fill-current" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 pr-6">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="font-bold text-gray-900 dark:text-white leading-tight truncate text-sm sm:text-base group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              {user.name || "Unnamed User"}
            </h3>
            {isSelf && (
              <span className="text-[9px] font-bold uppercase bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 px-1 py-0.5 rounded shrink-0">
                YOU
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 mt-0.5">
            <Shield size={10} className="text-indigo-500 shrink-0" />
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium truncate">
              {user.role_name || "Member"}
            </p>
          </div>
          <div className="text-[9px] text-gray-400 font-mono mt-0.5 opacity-70">
            ID: #{user.id}
          </div>
        </div>
      </div>
      {user.payment_status && (
        <div
          className={`absolute -left-2 top-12 w-3 h-3 rounded-full border-2 border-white dark:border-gray-900 ${user.payment_status === "completed" ? "bg-emerald-500" : user.payment_status === "pending" ? "bg-amber-500" : "bg-red-500"}`}
        />
      )}

      {/* Quick Stats Grid - Updated with Payment Status */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2 mb-4">
        <div className="bg-gray-50 dark:bg-gray-800/40 p-1.5 sm:p-2 rounded-lg border border-gray-100 dark:border-gray-800 flex flex-col items-center justify-center min-w-0">
          <p className="text-[8px] sm:text-[9px] font-bold text-gray-400 uppercase tracking-tighter truncate w-full text-center">
            Logins
          </p>
          <p className="text-xs sm:text-sm font-black text-gray-900 dark:text-white">
            {user.login_count || 0}
          </p>
        </div>

        {/* Payment Status */}
        {user.payment_status ? (
          <div
            className={`p-1.5 sm:p-2 rounded-lg border flex flex-col items-center justify-center min-w-0 ${user.payment_status === "completed" ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400" : user.payment_status === "pending" ? "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800/50 text-amber-600 dark:text-amber-400" : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-400"}`}
          >
            <p className="text-[8px] sm:text-[9px] font-bold uppercase tracking-tighter truncate w-full text-center">
              Payment
            </p>
            <p className="text-[10px] sm:text-xs font-black truncate">
              {user.payment_status === "completed"
                ? "PAID"
                : user.payment_status === "pending"
                  ? "PENDING"
                  : "OVERDUE"}
            </p>
          </div>
        ) : (
          <div className="bg-gray-50 dark:bg-gray-800/40 p-1.5 sm:p-2 rounded-lg border border-gray-100 dark:border-gray-800 flex flex-col items-center justify-center min-w-0">
            <p className="text-[8px] sm:text-[9px] font-bold text-gray-400 uppercase tracking-tighter truncate w-full text-center">
              Payment
            </p>
            <p className="text-xs sm:text-sm font-black text-gray-900 dark:text-white">
              NONE
            </p>
          </div>
        )}

        {/* Status Button */}
        <button
          onClick={toggleStatus}
          disabled={actionLoading === "status"}
          className={`p-1.5 sm:p-2 rounded-lg border transition-all flex flex-col items-center justify-center relative overflow-hidden min-w-0
      ${
        user.can_login
          ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400"
          : "bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800/50 text-rose-600 dark:text-rose-400"
      }`}
        >
          <p className="text-[8px] sm:text-[9px] font-bold uppercase tracking-tighter truncate w-full text-center">
            Status
          </p>
          {actionLoading === "status" ? (
            <Loader2 size={10} className="animate-spin mt-0.5" />
          ) : (
            <p className="text-[10px] sm:text-xs font-black truncate">
              {user.can_login ? "ACTIVE" : "LOCKED"}
            </p>
          )}
        </button>
      </div>
      {/* Details Section */}
      <div className="space-y-2 mb-4 flex-grow min-w-0">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 dark:text-gray-400 overflow-hidden">
          <Mail size={12} className="text-gray-400 shrink-0" />
          <span className="truncate block">{user.email || "No email"}</span>
        </div>

        {user.mobile && (
          <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            <Phone size={12} className="text-gray-400 shrink-0" />
            <span className="truncate">{user.mobile}</span>
          </div>
        )}

        {showDetails && (
          <div className="space-y-1.5 pt-2 border-t border-gray-100 dark:border-gray-800 animate-in fade-in slide-in-from-top-1 duration-200">
            <div className="flex items-center justify-between text-[10px] sm:text-xs">
              <span className="text-gray-500">Created</span>
              <span className="text-gray-700 dark:text-gray-300 font-medium">
                {formatDate(user.created_at)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[10px] sm:text-xs">
              <span className="text-gray-500">Last Login</span>
              <span className="text-gray-700 dark:text-gray-300 font-medium">
                {formatDate(user.last_login_at)}
              </span>
            </div>
            {user.last_login_ip && (
              <div className="text-[10px] text-gray-400 truncate pt-1 font-mono">
                IP: {user.last_login_ip}
              </div>
            )}
          </div>
        )}

        {isSelf && (
          <div className="flex items-center gap-1.5 px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg w-fit mt-1">
            <Sparkles size={10} />
            <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-widest">
              Current Session
            </span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 mt-auto pt-3 border-t border-gray-100 dark:border-gray-800">
        <button
          onClick={quickView}
          className="p-2 sm:p-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-xl transition-colors shrink-0"
          title={showDetails ? "Hide details" : "Show details"}
        >
          {showDetails ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>

        <Link
          to={`/edit-user/${user.id}`}
          onClick={(e) => e.stopPropagation()}
          className="flex-1 py-2 sm:py-2.5 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-600 dark:hover:bg-indigo-600 hover:text-white text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-2 min-w-0"
        >
          <Edit3 size={14} className="shrink-0" />
          <span className="truncate">Edit</span>
        </Link>

        {(user.legacy_user_flag || actionLoading === "magic") && (
          <button
            onClick={sendMagicLink}
            disabled={actionLoading === "magic"}
            className="p-2 sm:p-2.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white rounded-xl transition-all flex items-center justify-center shrink-0"
            title="Send Magic Link"
          >
            {actionLoading === "magic" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}
          </button>
        )}
      </div>

      {/* Hover Actions - Hidden on touch devices usually, adjusted for visibility */}
      <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:block">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowDetails(!showDetails);
          }}
          className="p-1.5 bg-white dark:bg-gray-800 shadow-md rounded-lg border border-gray-100 dark:border-gray-700"
        >
          <MoreVertical size={14} />
        </button>
      </div>
    </div>
  );
};

export default UserCard;
