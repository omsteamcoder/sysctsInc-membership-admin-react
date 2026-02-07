import React, { useState, useRef, useEffect } from "react";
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
  Phone,
  Eye,
  EyeOff,
  MoreVertical,
  CheckCircle,
  XCircle,
  Lock,
  Unlock,
  Star,
  Clock,
  ExternalLink,
  Copy,
} from "lucide-react";
import { usersApi } from "../../lib/api-client";
import { toast } from "react-hot-toast";

/* ------------------ SHARED HELPERS ------------------ */
const formatDate = (d) => {
  if (!d) return "Never";
  const date = new Date(d);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "2-digit" : undefined,
  });
};

const StatusBadge = ({ canLogin, legacy, paymentStatus }) => (
  <div className="flex items-center gap-1">
    <div
      className={`w-2 h-2 rounded-full ${canLogin ? "bg-emerald-500" : "bg-rose-500"}`}
    />
    <span
      className={`text-xs font-bold ${canLogin ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}
    >
      {canLogin ? "ACTIVE" : "LOCKED"}
    </span>
    {legacy && (
      <span className="text-[10px] px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full">
        LEGACY
      </span>
    )}
    {paymentStatus && (
      <span
        className={`text-[10px] px-1.5 py-0.5 rounded-full ${paymentStatus === "completed" ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" : paymentStatus === "pending" ? "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400" : "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"}`}
      >
        {paymentStatus === "completed"
          ? "PAID"
          : paymentStatus === "pending"
            ? "PENDING"
            : "OVERDUE"}
      </span>
    )}
  </div>
);
/* ------------------ MAIN COMPONENT ------------------ */
export default function UserListItem({
  user,
  isSelf,
  onRefresh,
  isSelected,
  onSelect,
}) {
  const [loading, setLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const actionsRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (actionsRef.current && !actionsRef.current.contains(event.target)) {
        setShowActions(false);
        setShowMobileMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSoftDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm(`Move ${user.name} to recycle bin?`)) return;

    try {
      setLoading(true);
      await usersApi.softDelete(user.id);
      toast.success("User moved to recycle bin");
      onRefresh();
    } catch {
      toast.error("Failed to delete user");
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (e) => {
    e.stopPropagation();
    if (isSelf) {
      toast.error("Cannot modify your own status");
      return;
    }

    setLoading(true);
    try {
      if (user.can_login) {
        await usersApi.disableUser(user.id);
        toast.success("User deactivated");
      } else {
        await usersApi.enableUser(user.id, "Temp123!");
        toast.success("User activated");
      }
      onRefresh();
    } finally {
      setLoading(false);
    }
  };

  const sendLegacyLogin = async (e) => {
    e.stopPropagation();
    if (!window.confirm(`Send login details to ${user.email}?`)) return;

    try {
      setLoading(true);
      await usersApi.sendLegacyLogin(user.id);
      toast.success("Login email sent!");
    } catch {
      toast.error("Failed to send email");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  };

  return (
    <div className="relative">
      {/* MOBILE VIEW - COMPACT DESIGN */}
      <div
        className={`md:hidden p-3 border-b border-gray-100 dark:border-gray-800 transition-colors relative
          ${isSelected ? "bg-indigo-50 dark:bg-indigo-900/20" : "bg-white dark:bg-gray-900 hover:bg-gray-50/50 dark:hover:bg-gray-800/40"}`}
        onClick={() => onSelect && onSelect(user.id)}
      >
        {/* Selection Checkbox */}
        {onSelect && (
          <div className="absolute top-3 left-3 z-10">
            <div
              className={`w-5 h-5 rounded border flex items-center justify-center
                ${isSelected ? "bg-indigo-600 border-indigo-600" : "bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"}`}
            >
              {isSelected && <CheckCircle size={12} className="text-white" />}
            </div>
          </div>
        )}

        <div className="flex items-start justify-between gap-2 pl-8">
          {/* User Info */}
          <div className="flex flex-col gap-2 flex-1 min-w-0">
            <div className="flex items-center gap-2">
              {/* Avatar */}
              <div className="shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs">
                {user.name?.charAt(0)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 truncate text-sm">
                    {user.name}
                  </h4>
                  {isSelf && (
                    <span className="text-[9px] font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-1 py-0.5 rounded">
                      YOU
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <div className="flex items-center gap-1">
                    <Shield size={10} className="text-indigo-500" />
                    <span className="text-xs text-gray-600 dark:text-gray-400 truncate">
                      {user.role_name || "Member"}
                    </span>
                  </div>
                  <div className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                  <span className="text-[10px] text-gray-400 font-mono">
                    #{user.id}
                  </span>
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400 group">
                <Mail size={10} className="text-gray-400 shrink-0" />
                <span className="truncate flex-1">{user.email}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    copyToClipboard(user.email, "Email");
                  }}
                  className="opacity-0 group-hover:opacity-100 hover:text-indigo-600 p-0.5 transition-opacity"
                >
                  <Copy size={9} />
                </button>
              </div>

              {user.mobile && (
                <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400">
                  <Phone size={10} className="text-gray-400 shrink-0" />
                  <span className="truncate">{user.mobile}</span>
                </div>
              )}
            </div>

            {/* Status & Activity */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-50 dark:border-gray-800/50">
              <StatusBadge
                canLogin={user.can_login}
                legacy={user.legacy_user_flag}
                paymentStatus={user.payment_status}
              />
              <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                <Clock size={10} />
                <span>{formatDate(user.last_login_at)}</span>
                <div className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                <span className="font-medium">
                  {user.login_count || 0} logins
                </span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-3 gap-1.5 pt-2">
              <Link
                to={`/edit-user/${user.id}`}
                onClick={(e) => e.stopPropagation()}
                className="py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded text-xs font-bold text-center hover:bg-indigo-600 hover:text-white transition-colors flex items-center justify-center gap-1"
              >
                <Edit3 size={10} />
                <span>Edit</span>
              </Link>
              <button
                onClick={toggleStatus}
                disabled={loading || isSelf}
                className={`py-1.5 rounded text-xs font-bold transition-colors flex items-center justify-center gap-1
                  ${
                    user.can_login
                      ? "bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white"
                      : "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white"
                  }`}
              >
                {user.can_login ? <Lock size={10} /> : <Unlock size={10} />}
                <span>{user.can_login ? "Lock" : "Unlock"}</span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMobileMenu(!showMobileMenu);
                }}
                className="py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded text-xs font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-1"
              >
                <MoreVertical size={10} />
                <span>More</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {showMobileMenu && (
          <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-800">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded text-xs font-bold text-center hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-1"
              >
                {showDetails ? <EyeOff size={10} /> : <Eye size={10} />}
                {showDetails ? "Hide Details" : "Details"}
              </button>
              {user.legacy_user_flag && !isSelf && (
                <button
                  onClick={sendLegacyLogin}
                  className="py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded text-xs font-bold text-center hover:bg-indigo-600 hover:text-white transition-colors flex items-center justify-center gap-1"
                >
                  <KeyRound size={10} />
                  Send Login
                </button>
              )}
              <button
                onClick={handleSoftDelete}
                className="py-1.5 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded text-xs font-bold text-center hover:bg-rose-600 hover:text-white transition-colors flex items-center justify-center gap-1 col-span-2"
              >
                <Trash2 size={10} />
                Delete User
              </button>
            </div>
          </div>
        )}

        {/* Mobile Details Panel */}
        {showDetails && (
          <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-800">
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="text-[9px] text-gray-400 uppercase font-medium">
                    Created
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 truncate">
                    {user.created_at
                      ? new Date(user.created_at).toLocaleDateString()
                      : "N/A"}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] text-gray-400 uppercase font-medium">
                    Last IP
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 font-mono truncate">
                    {user.last_login_ip || "N/A"}
                  </div>
                </div>
              </div>
              <div>
                <div className="text-[9px] text-gray-400 uppercase font-medium">
                  Email Status
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  {user.email_verified ? "Verified" : "Unverified"}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* DESKTOP VIEW - FIXED LAYOUT */}
      <div
        className={`hidden md:flex items-center px-4 py-3 border-b border-gray-100 dark:border-gray-800 transition-colors
          ${isSelected ? "bg-indigo-50 dark:bg-indigo-900/20" : "bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/40"}`}
        onClick={() => onSelect && onSelect(user.id)}
      >
        {/* Selection Checkbox */}
        {onSelect && (
          <div className="w-8 flex-shrink-0 flex items-center justify-center">
            <div
              className={`w-4 h-4 rounded border flex items-center justify-center cursor-pointer
                ${isSelected ? "bg-indigo-600 border-indigo-600" : "bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"}`}
            >
              {isSelected && <CheckCircle size={10} className="text-white" />}
            </div>
          </div>
        )}

        {/* Actions Menu */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowActions(!showActions);
          }}
          className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-500 dark:text-gray-400 transition-colors"
        >
          <MoreVertical size={18} />
        </button>

        {/* Dropdown Menu - Positioning fixed */}
        {showActions && (
          <div className="absolute right-0 top-full mt-1 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
            <div className="py-1">
              <Link
                to={`/edit-user/${user.id}`}
                className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm text-gray-700 dark:text-gray-300 w-full"
                onClick={(e) => e.stopPropagation()}
              >
                <Edit3 size={16} />
                Edit Profile
              </Link>

              <button
                onClick={toggleStatus}
                disabled={loading || isSelf}
                className={`flex items-center gap-2 px-4 py-2 text-sm w-full text-left transition-colors
                    ${
                      user.can_login
                        ? "hover:bg-rose-50 dark:hover:bg-rose-900/20 text-rose-600 dark:text-rose-400"
                        : "hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"
                    } ${(loading || isSelf) && "opacity-50 cursor-not-allowed"}`}
              >
                {user.can_login ? <Lock size={16} /> : <Unlock size={16} />}
                {user.can_login ? "Disable User" : "Enable User"}
              </button>

              {user.legacy_user_flag && !isSelf && (
                <button
                  onClick={sendLegacyLogin}
                  className="flex items-center gap-2 px-4 py-2 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 text-sm w-full text-left"
                >
                  <KeyRound size={16} />
                  Send Login Link
                </button>
              )}

              <button
                onClick={() => setShowDetails(!showDetails)}
                className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm text-gray-700 dark:text-gray-300 w-full text-left"
              >
                {showDetails ? <EyeOff size={16} /> : <Eye size={16} />}
                {showDetails ? "Hide Details" : "View Details"}
              </button>

              <div className="border-t border-gray-200 dark:border-gray-700 my-1" />

              <button
                onClick={handleSoftDelete}
                className="flex items-center gap-2 px-4 py-2 hover:bg-rose-50 dark:hover:bg-rose-900/20 text-rose-600 dark:text-rose-400 text-sm w-full text-left"
              >
                <Trash2 size={16} />
                Move to Recycle Bin
              </button>

              {/* Payment Status */}
              {user.payment_status && (
                <div className="flex items-center gap-2 mt-1">
                  <CreditCard
                    size={12}
                    className={
                      user.payment_status === "completed"
                        ? "text-emerald-500"
                        : user.payment_status === "pending"
                          ? "text-amber-500"
                          : "text-red-500"
                    }
                  />
                  <span
                    className={`text-xs font-medium ${user.payment_status === "completed" ? "text-emerald-600 dark:text-emerald-400" : user.payment_status === "pending" ? "text-amber-600 dark:text-amber-400" : "text-red-600 dark:text-red-400"}`}
                  >
                    {user.payment_status.charAt(0).toUpperCase() +
                      user.payment_status.slice(1)}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Desktop Details Row */}
      {showDetails && (
        <div className="hidden md:block bg-gray-50 dark:bg-gray-900/30 border-b border-gray-100 dark:border-gray-800">
          <div className="px-4 py-3">
            <div className="grid grid-cols-4 gap-6">
              <div>
                <div className="text-xs text-gray-400 uppercase font-medium mb-1">
                  Created Date
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  {user.created_at
                    ? new Date(user.created_at).toLocaleDateString()
                    : "N/A"}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-400 uppercase font-medium mb-1">
                  Last Login IP
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300 font-mono">
                  {user.last_login_ip || "N/A"}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-400 uppercase font-medium mb-1">
                  Email Status
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  {user.email_verified ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                      Verified
                    </span>
                  ) : (
                    <span className="text-amber-600 dark:text-amber-400 font-medium">
                      Unverified
                    </span>
                  )}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-400 uppercase font-medium mb-1">
                  Last Updated
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  {user.updated_at ? formatDate(user.updated_at) : "Never"}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
