import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Shield, Trash2, Ban, UserCheck, History, Edit3, Mail, Phone,
  CreditCard, Hash, MapPin, CheckCircle2, XCircle, Loader2, MoreHorizontal
} from "lucide-react";
import { usersApi } from "../../lib/api-client";
import { toast } from "react-hot-toast";

const InfoItem = ({ icon: Icon, label, value, highlight = false }) => {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-1 min-w-0">
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
        <Icon size={10} /> {label}
      </span>
      <span
        className={`text-sm font-semibold truncate ${
          highlight ? "text-indigo-600 dark:text-indigo-400" : "text-gray-700 dark:text-gray-300"
        }`}
      >
        {value}
      </span>
    </div>
  );
};

const UserCard = ({ user, isSelf, onRefresh }) => {
  const [actionLoading, setActionLoading] = useState(false);

  const handleStatusToggle = async () => {
    if (isSelf) return;
    const action = user.can_login ? "disable" : "enable";
    if (!window.confirm(`Are you sure you want to ${action} ${user.name}'s access?`)) return;

    try {
      setActionLoading(true);
      if (user.can_login) {
        await usersApi.disableUser(user.id);
        toast.success("Account suspended");
      } else {
        await usersApi.enableUser(user.id, "Temp123!");
        toast.success("Account activated");
      }
      onRefresh();
    } catch (err) {
      toast.error("Status update failed");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (isSelf || !window.confirm(`Permanently delete ${user.name}? This cannot be undone.`)) return;
    
    try {
      setActionLoading(true);
      await usersApi.delete(user.id);
      toast.success("User removed successfully");
      onRefresh();
    } catch (err) {
      toast.error("Deletion failed");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className={`group relative bg-white dark:bg-gray-900 rounded-3xl p-6 border-2 transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/5 ${
      isSelf ? "border-indigo-500 shadow-lg shadow-indigo-100 dark:shadow-none" : "border-transparent shadow-sm hover:border-indigo-100 dark:hover:border-indigo-900/50"
    }`}>
      
      {/* Self Badge */}
      {isSelf && (
        <div className="absolute -top-3 left-6 px-3 py-1 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg">
          You
        </div>
      )}

      {/* Header Section */}
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-2xl shadow-inner group-hover:scale-105 transition-transform">
              {user.name?.charAt(0)}
            </div>
            <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-4 border-white dark:border-gray-900 ${user.can_login ? 'bg-emerald-500' : 'bg-rose-500'}`} />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-lg text-gray-900 dark:text-white leading-tight truncate">
              {user.name}
            </h3>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              <span className="text-[10px] bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                {user.role_name || "Member"}
              </span>
              {user.legacy_user_flag && (
                <span className="text-[10px] bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                  Legacy
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-2 gap-y-4 gap-x-2 mb-6">
        <InfoItem icon={Mail} label="Email" value={user.email} />
        <InfoItem icon={Phone} label="Mobile" value={user.mobile} />
        <InfoItem icon={CreditCard} label="PAN" value={user.pan_number} />
        <InfoItem icon={Hash} label="ID No" value={user.individual_no} />
        <InfoItem icon={History} label="Usage" value={user.login_count > 0 ? `${user.login_count} logins` : null} />
        <InfoItem icon={MapPin} label="Source" value={user.registration_source} />
      </div>

      {/* Action Footer */}
      <div className="flex items-center gap-2 pt-4 border-t border-gray-50 dark:border-gray-800">
        <Link
          to={`/edit-user/${user.id}`}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gray-50 dark:bg-gray-800 hover:bg-indigo-600 hover:text-white text-gray-600 dark:text-gray-400 rounded-xl text-xs font-bold transition-all"
        >
          <Edit3 size={14} /> Edit
        </Link>

        {!isSelf && (
          <>
            <button
              onClick={handleStatusToggle}
              disabled={actionLoading}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                user.can_login
                  ? "text-rose-600 bg-rose-50 hover:bg-rose-600 hover:text-white"
                  : "text-emerald-600 bg-emerald-50 hover:bg-emerald-600 hover:text-white"
              }`}
            >
              {actionLoading ? <Loader2 size={14} className="animate-spin" /> : user.can_login ? <Ban size={14} /> : <UserCheck size={14} />}
              <span className="hidden sm:inline">{user.can_login ? "Suspend" : "Activate"}</span>
            </button>
            <button
              onClick={handleDelete}
              disabled={actionLoading}
              className="p-2.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
              title="Delete User"
            >
              <Trash2 size={16} />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default UserCard;