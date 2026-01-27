import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import {
  Users,
  Crown,
  Wallet,
  Search,
  LayoutGrid,
  List,
  Filter,
  Loader2,
  UserCheck,
  RefreshCcw,
  UserPlus,
  Trash2Icon,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { profilesApi } from "../../lib/api-client";
import ProfileCard from "./ProfileCard";
import { Link } from "react-router-dom";

const ProfileList = () => {
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState(
    () => localStorage.getItem("profile_view_preference") || "grid",
  );

  useEffect(() => {
    localStorage.setItem("profile_view_preference", viewMode);
  }, [viewMode]);
  console.log(profiles);

  const fetchProfiles = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);

      const data = await profilesApi.getAllWithProfiles(); // backend now returns {user, profile}

      const normalized = data
  .filter(p => !p.user.deleted_at)
  .map((p) => ({
    user_id: p.user.id,
    name: p.user.name,
    email: p.user.email,
    mobile: p.user.mobile,
    role: p.user.role,
    legacy_user: p.user.legacy_user_flag,
    deleted_at: p.user.deleted_at,
    is_deleted: !!p.user.deleted_at,

    profile: p.profile ?? null,
  }));

      setProfiles(normalized);
    } catch (error) {
  if (!error.response) {
    toast.error("Network error. Check your connection.");
  } else if (error.response.status === 401) {
    toast.error("Session expired. Please log in again.");
  } else if (error.response.status === 403) {
    toast.error("You don’t have permission to view profiles.");
  } else {
    toast.error("Failed to load profiles. Try refreshing.");
  }
}finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  const stats = useMemo(
    () => ({
      total: profiles.length,
      withMembership: profiles.filter((p) => p.profile?.membership_type).length,
      withCrypto: profiles.filter(
        (p) => p.profile?.crypto_wallet || p.profile?.crypto_exchange,
      ).length,
    }),
    [profiles],
  );

  const filteredProfiles = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return profiles;
    return profiles.filter(
      (p) =>
        p.name?.toLowerCase().includes(term) ||
        p.email?.toLowerCase().includes(term) ||
        p.profile?.crypto_wallet?.toLowerCase().includes(term),
    );
  }, [profiles, searchTerm]);

  if (loading && profiles.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
        <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest">
          Loading Directory
        </p>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter">
            User Directory
          </h1>
          <p className="text-gray-500 font-medium mt-1">
            Global financial profiles
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/users/recycle-bin"
            className="text-rose-600 hover:text-rose-700 text-sm font-semibold"
          >
            <Trash2Icon size={18} />{" "}
            <span className="hidden sm:inline">Recycle Bin</span>
          </Link>
          <div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-2xl flex gap-1 border border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setViewMode("list")}
              className={`p-2.5 rounded-xl ${viewMode === "list" ? "bg-white dark:bg-gray-700 shadow-sm text-indigo-600" : "text-gray-400"}`}
            >
              <List size={20} />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2.5 rounded-xl ${viewMode === "grid" ? "bg-white dark:bg-gray-700 shadow-sm text-indigo-600" : "text-gray-400"}`}
            >
              <LayoutGrid size={20} />
            </button>
          </div>
          <button
            onClick={() => fetchProfiles(true)}
            className="p-3.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-500"
          >
            <RefreshCcw
              size={20}
              className={refreshing ? "animate-spin" : ""}
            />
          </button>
          <button
            onClick={() => navigate("/add-profile")}
            className="bg-indigo-600 text-white px-6 py-3.5 rounded-2xl font-black text-sm shadow-lg shadow-indigo-200 dark:shadow-none flex items-center gap-2"
          >
            <UserPlus size={18} /> Add Profile
          </button>
        </div>
      </header>

      {/* Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          label="Total"
          value={stats.total}
          icon={<Users size={24} />}
          color="indigo"
        />
        <StatCard
          label="Premium"
          value={stats.withMembership}
          icon={<Crown size={24} />}
          color="amber"
        />
        <StatCard
          label="Crypto"
          value={stats.withCrypto}
          icon={<Wallet size={24} />}
          color="emerald"
        />
      </section>

      {/* Search */}
      <section className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-2 shadow-sm">
        <div className="flex items-center relative">
          <Search className="absolute left-5 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search directory..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-14 pr-12 py-4 bg-transparent border-none focus:ring-0 font-bold dark:text-white"
          />
        </div>
      </section>

      {/* Grid/List Rendering */}
      <main
        className={
          viewMode === "grid"
            ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            : "space-y-4"
        }
      >
        {filteredProfiles.map((profile) => (
          <ProfileCard
            key={profile.user_id}
            profile={profile.profile}
            user={profile}
            onUpdate={() => fetchProfiles(true)}
            viewMode={viewMode}
          />
        ))}
      </main>
    </div>
  );
};

const StatCard = ({ label, value, icon, color }) => {
  const themes = {
    indigo:
      "bg-indigo-50 text-indigo-600 border-indigo-100 dark:bg-indigo-900/20",
    amber: "bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-900/20",
    emerald:
      "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/20",
  };
  return (
    <div className="p-7 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center justify-between">
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">
          {label}
        </p>
        <p className="text-3xl font-black text-gray-900 dark:text-white">
          {value}
        </p>
      </div>
      <div className={`p-4 rounded-2xl ${themes[color]}`}>{icon}</div>
    </div>
  );
};

export default ProfileList;
