import React, { useState, useEffect, useCallback, useMemo } from "react";
import { rolesApi } from "../lib/api-client";
import {
  Plus, Edit, Trash2, Search, Loader2, AlertCircle, Shield, 
  Users, Key, ToggleLeft, ToggleRight, Eye, EyeOff, 
  List, LayoutGrid, ChevronDown, ChevronUp
} from "lucide-react";
import { toast } from "react-hot-toast";
import { Link } from "react-router-dom";

// Helper hook for debounced search
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export function RoleList() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  
  // 1. Persistent View Mode: Initialize from localStorage (default to 'list')
  const [viewMode, setViewMode] = useState(() => {
    return localStorage.getItem("role_view_preference") || "list";
  });

  const [expandedRoleId, setExpandedRoleId] = useState(null);
  const debouncedSearch = useDebounce(searchTerm, 400);

  // 2. Save preference whenever viewMode changes
  useEffect(() => {
    localStorage.setItem("role_view_preference", viewMode);
  }, [viewMode]);

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await rolesApi.getAll();
      setRoles(Array.isArray(data) ? data : data.roles || []);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || "Failed to load roles";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRoleLocally = useCallback((roleId, updatedData) => {
    setRoles(prev => prev.map(r => r.id === roleId ? { ...r, ...updatedData } : r));
  }, []);

  const handleDeleteLocally = useCallback((roleId) => {
    setRoles(prev => prev.filter(r => r.id !== roleId));
  }, []);

  const toggleExpand = useCallback((id) => {
    setExpandedRoleId(prev => (prev === id ? null : id));
  }, []);

  const filteredRoles = useMemo(() => {
    return roles.filter(role => 
      role?.name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      role?.description?.toLowerCase().includes(debouncedSearch.toLowerCase())
    );
  }, [roles, debouncedSearch]);

  const stats = useMemo(() => ({
    total: roles.length,
    active: roles.filter(r => r.is_active).length,
    admins: roles.filter(r => r.name?.toLowerCase().includes('admin')).length,
    users: roles.filter(r => r.name?.toLowerCase() === 'user').length
  }), [roles]);

  if (loading && roles.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center py-24 space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
        <p className="text-gray-500 font-medium animate-pulse">Synchronizing permissions...</p>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto space-y-6 p-4 ">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Access Control</h1>
          <p className="text-gray-500 text-sm font-medium">Define and manage system privilege levels</p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Toggle with State Persistence */}
          <div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-xl flex gap-1 border border-gray-200 dark:border-gray-700">
            <button 
              onClick={() => setViewMode('list')} 
              className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm text-indigo-600' : 'text-gray-400'}`}
            >
              <List size={20} />
            </button>
            <button 
              onClick={() => setViewMode('grid')} 
              className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-gray-700 shadow-sm text-indigo-600' : 'text-gray-400'}`}
            >
              <LayoutGrid size={20} />
            </button>
          </div>
          <Link
            to='/add-role'
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-200 dark:shadow-none transition-all active:scale-95"
          >
            <Plus size={18} /> New Role
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Roles" value={stats.total} icon={<Shield className="text-indigo-500" />} />
        <StatCard title="Active" value={stats.active} icon={<ToggleRight className="text-emerald-500" />} />
        <StatCard title="Standard Users" value={stats.users} icon={<Users className="text-purple-500" />} />
        <StatCard title="Privileged" value={stats.admins} icon={<Key className="text-rose-500" />} />
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-2 shadow-sm flex items-center">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search roles or permissions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-transparent border-none focus:ring-0 text-sm font-semibold"
          />
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-100 text-rose-700 px-4 py-3 rounded-xl flex items-center gap-2">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {/* Roles Display */}
      <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 gap-4" : "space-y-3"}>
        {filteredRoles.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-gray-50 dark:bg-gray-800/50 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-700">
            <p className="text-gray-500 font-medium">No roles match your search criteria.</p>
          </div>
        ) : (
          filteredRoles.map(role => (
            viewMode === 'grid' ? (
              <RoleCard 
                key={role.id} 
                role={role} 
                onUpdate={handleUpdateRoleLocally}
                onDelete={handleDeleteLocally}
              />
            ) : (
              <RoleRow 
                key={role.id}
                role={role}
                isExpanded={expandedRoleId === role.id}
                onToggle={() => toggleExpand(role.id)}
                onUpdate={handleUpdateRoleLocally}
                onDelete={handleDeleteLocally}
              />
            )
          ))
        )}
      </div>
    </div>
  );
}

const StatCard = ({ title, value, icon }) => (
  <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{title}</p>
        <p className="text-2xl font-black text-gray-900 dark:text-white">{value}</p>
      </div>
      <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded-xl">{icon}</div>
    </div>
  </div>
);

// --- LIST ROW COMPONENT ---
const RoleRow = React.memo(({ role, isExpanded, onToggle, onUpdate, onDelete }) => {
  const [busy, setBusy] = useState(false);

  const toggleStatus = async (e) => {
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    try {
      const newStatus = !role.is_active;
      await rolesApi.update(role.id, { is_active: newStatus });
      onUpdate(role.id, { is_active: newStatus });
      toast.success(`${role.name} status updated`);
    } catch (err) {
      toast.error("Update failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`group bg-white dark:bg-gray-900 border rounded-2xl transition-all duration-300 overflow-hidden ${
      isExpanded ? 'border-indigo-500 shadow-xl' : 'border-gray-100 dark:border-gray-800 hover:shadow-md'
    }`}>
      <div onClick={onToggle} className="flex items-center p-4 cursor-pointer gap-4">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600">
          <Shield size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-gray-900 dark:text-white capitalize">{role.name}</h4>
          <p className="text-xs text-gray-500 truncate">{role.description || 'No description'}</p>
        </div>
        <div className="flex items-center gap-4">
          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${
            role.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-400'
          }`}>
            {role.is_active ? 'Active' : 'Draft'}
          </span>
          {isExpanded ? <ChevronUp size={20} className="text-indigo-500" /> : <ChevronDown size={20} className="text-gray-400" />}
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 pt-2 bg-gray-50/50 dark:bg-gray-800/30 border-t border-gray-100 dark:border-gray-800 animate-in slide-in-from-top-2">
          <div className="flex flex-wrap gap-4 items-center justify-between mt-2">
            <div className="flex gap-2">
              {role.permissions && Object.keys(role.permissions).slice(0, 5).map(k => (
                <span key={k} className="text-[9px] bg-white dark:bg-gray-800 px-2 py-1 rounded border border-gray-100 dark:border-gray-700 font-bold text-gray-500 uppercase">
                  {k.replace(/_/g, ' ')}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button onClick={toggleStatus} className="text-xs font-bold text-indigo-600 hover:underline px-2">
                {role.is_active ? 'Deactivate' : 'Activate'}
              </button>
              <button onClick={() => window.location.href = `/edit-role/${role.id}`} className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"><Edit size={16} /></button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm("Delete role?")) {
                    rolesApi.delete(role.id).then(() => onDelete(role.id));
                    toast.success("Role deleted");
                  }
                }} 
                className="p-2 text-gray-400 hover:text-rose-600 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

// --- GRID CARD COMPONENT ---
const RoleCard = React.memo(({ role, onUpdate, onDelete }) => {
  const [showPerms, setShowPerms] = useState(false);
  const [busy, setBusy] = useState(false);

  const toggleStatus = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const newStatus = !role.is_active;
      await rolesApi.update(role.id, { is_active: newStatus });
      onUpdate(role.id, { is_active: newStatus });
      toast.success(`${role.name} updated`);
    } catch (err) {
      toast.error("Status update failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-5 hover:shadow-xl transition-all duration-300">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center">
            <Shield className="text-indigo-600" size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white capitalize">{role.name}</h3>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-tighter ${
              role.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'
            }`}>
              {role.is_active ? 'Live' : 'Draft'}
            </span>
          </div>
        </div>
        
        <button onClick={toggleStatus} disabled={busy} className={`p-2 rounded-xl transition-colors ${role.is_active ? 'text-emerald-500 hover:bg-emerald-50' : 'text-gray-400 hover:bg-gray-50'}`}>
          {busy ? <Loader2 className="animate-spin" size={24} /> : role.is_active ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
        </button>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 line-clamp-2 min-h-[40px]">
        {role.description || "No description provided."}
      </p>

      <div className="mb-6">
        <button 
          onClick={() => setShowPerms(!showPerms)}
          className="w-full flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl transition-all"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-gray-600 dark:text-gray-300">
            <Key size={14} className="text-indigo-500" /> Capabilities
          </div>
          {showPerms ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>

        {showPerms && (
          <div className="mt-3 grid grid-cols-2 gap-2 animate-in slide-in-from-top-2 duration-200">
            {role.permissions && Object.entries(role.permissions).map(([key, val]) => (
                <div key={key} className="flex items-center justify-between p-2 border border-gray-50 dark:border-gray-800 rounded-lg">
                  <span className="text-[10px] font-bold text-gray-500 uppercase truncate">{key.replace(/_/g, ' ')}</span>
                  <div className={`w-1.5 h-1.5 rounded-full ${val ? 'bg-indigo-500' : 'bg-gray-300'}`} />
                </div>
              ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 pt-4 border-t border-gray-50 dark:border-gray-800">
        <button onClick={() => window.location.href = `/edit-role/${role.id}`} className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-black hover:bg-gray-50 transition-all">
          <Edit size={14} /> Update
        </button>
        <button 
          onClick={() => { if(window.confirm("Delete?")) rolesApi.delete(role.id).then(() => onDelete(role.id)); }}
          className="p-2.5 text-gray-400 hover:text-rose-600 rounded-xl transition-all"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
});