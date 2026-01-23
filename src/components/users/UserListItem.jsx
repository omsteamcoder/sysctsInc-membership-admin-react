import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Edit3,
  Ban,
  UserCheck,
  MoreVertical,
  KeyRound,
  Trash2,
  Shield,
} from "lucide-react";

const UserListItem = ({ user, isSelf, onRefresh }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="grid grid-cols-12 gap-4 p-4 items-center bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl hover:border-indigo-500 transition-colors relative">
      <div className="col-span-12 md:col-span-5 flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 flex items-center justify-center font-bold">
          {user.name?.charAt(0)}
        </div>
        <div className="min-w-0">
          <p className="font-bold text-gray-900 dark:text-white truncate">
            {user.name}
          </p>
          <p className="text-xs text-gray-500 truncate">{user.email}</p>
        </div>
      </div>

      <div className="hidden md:block md:col-span-3">
        <span className="text-xs font-bold text-gray-600 dark:text-gray-400 flex items-center gap-1">
          <Shield size={12} /> {user.role_name || "Member"}
        </span>
      </div>

      <div className="col-span-6 md:col-span-2">
        <div
          className={`text-[10px] font-black px-2 py-1 rounded-md inline-block ${user.can_login ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}
        >
          {user.can_login ? "ACTIVE" : "INACTIVE"}
        </div>
      </div>

      <div
        className="col-span-6 md:col-span-2 text-right relative"
        ref={menuRef}
      >
        <div className="flex items-center justify-end gap-2">
          <Link
            to={`/edit-user/${user.id}`}
            className="p-2 text-gray-400 hover:text-indigo-600"
          >
            <Edit3 size={18} />
          </Link>

          {!isSelf && (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className={`p-2 rounded-lg transition-colors ${menuOpen ? "bg-gray-100 text-gray-900" : "text-gray-400 hover:bg-gray-50"}`}
              >
                <MoreVertical size={18} />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-[100] py-2">
                  <button className="w-full text-left px-4 py-2 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 flex items-center gap-2">
                    {user.can_login ? (
                      <Ban size={14} />
                    ) : (
                      <UserCheck size={14} />
                    )}
                    {user.can_login ? "Deactivate" : "Activate"}
                  </button>
                  <button className="w-full text-left px-4 py-2 text-sm font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2">
                    <Trash2 size={14} /> Delete Profile
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default UserListItem;
