import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Shield, Edit3, Mail, Send, Loader2, Sparkles, User
} from "lucide-react";
import { usersApi } from "../../lib/api-client";
import { toast } from "react-hot-toast";

const UserCard = ({ user, isSelf, onRefresh }) => {
  const [loading, setLoading] = useState(false);

  const toggleLegacy = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await usersApi.setLegacyFlag(user.id, !user.legacy_user_flag);
      toast.success("Legacy status updated");
      onRefresh();
    } catch (err) {
      toast.error("Update failed");
    } finally {
      setLoading(false);
    }
  };

  const sendMagicLink = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await usersApi.sendLegacyLogin(user.id);
      toast.success("Login email sent!");
    } catch (err) {
      toast.error("Failed to send email");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="group relative bg-white dark:bg-gray-900 rounded-[1.5rem] md:rounded-[2.5rem] p-3.5 md:p-6 border border-gray-100 dark:border-gray-800 hover:border-indigo-500/50 transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 overflow-hidden flex flex-col h-full">
      
      {/* Status Indicator Glow */}
      <div className={`absolute -right-2 -top-2 w-16 h-16 blur-2xl opacity-20 transition-opacity ${user.can_login ? 'bg-emerald-500' : 'bg-rose-500'}`} />

      {/* Header Section */}
      <div className="flex items-start gap-3 mb-4">
        <div className="relative shrink-0">
          <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white text-lg md:text-2xl font-black shadow-lg">
            {user.name?.charAt(0)}
          </div>
          <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 md:w-5 md:h-5 rounded-full border-2 md:border-4 border-white dark:border-gray-900 ${user.can_login ? 'bg-emerald-500' : 'bg-rose-500'}`} />
        </div>
        
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-gray-900 dark:text-white leading-tight truncate text-sm md:text-base group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {user.name}
          </h3>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Shield size={10} className="text-indigo-500 shrink-0" />
            <p className="text-[10px] md:text-xs text-gray-500 font-medium truncate uppercase tracking-tighter">
              {user.role_name || "Member"}
            </p>
          </div>
        </div>
      </div>

      {/* Stats/Badge Row */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-gray-50 dark:bg-gray-800/40 p-2 rounded-xl border border-transparent dark:border-gray-800/50 flex flex-col items-center justify-center">
          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">Logins</p>
          <p className="text-xs md:text-sm font-black dark:text-white">{user.login_count || 0}</p>
        </div>
        
        <button 
          onClick={toggleLegacy}
          disabled={loading}
          className={`p-2 rounded-xl border transition-all flex flex-col items-center justify-center ${
            user.legacy_user_flag 
              ? 'bg-amber-50 dark:bg-amber-900/10 border-amber-200/50 text-amber-600' 
              : 'bg-gray-50 dark:bg-gray-800/40 border-transparent text-gray-400'
          }`}
        >
          <p className="text-[9px] font-bold uppercase tracking-tighter">Legacy</p>
          <p className="text-xs md:text-sm font-black">{user.legacy_user_flag ? 'YES' : 'NO'}</p>
        </button>
      </div>

      {/* Info Rows */}
      <div className="space-y-2 mb-4 flex-grow">
        <div className="flex items-center gap-2 text-[11px] md:text-sm text-gray-600 dark:text-gray-400 px-1 truncate">
          <Mail size={12} className="text-gray-400 shrink-0" />
          <span className="truncate">{user.email}</span>
        </div>
        {isSelf && (
          <div className="flex items-center gap-1.5 px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg w-fit">
            <Sparkles size={10} />
            <span className="text-[9px] font-bold uppercase tracking-widest">Active Session</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 mt-auto pt-2 border-t border-gray-100 dark:border-gray-800">
        <Link 
          to={`/edit-user/${user.id}`} 
          className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-indigo-600 dark:hover:bg-indigo-600 hover:text-white text-gray-700 dark:text-gray-300 rounded-xl text-[10px] md:text-xs font-black transition-all text-center flex items-center justify-center gap-2"
        >
          <Edit3 size={14} className="md:hidden" />
          <span className="hidden md:inline text-xs font-bold uppercase tracking-wide">Edit Profile</span>
          <span className="md:hidden">EDIT</span>
        </Link>
        
        {(user.legacy_user_flag || loading) && (
          <button 
            onClick={sendMagicLink} 
            disabled={loading}
            className="p-2.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center"
            title="Send Magic Link"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        )}
      </div>
    </div>
  );
};

export default UserCard;