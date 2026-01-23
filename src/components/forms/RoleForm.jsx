import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { rolesApi } from "../../lib/api-client";
import {
  Save,
  ArrowLeft,
  Loader2,
  AlertCircle,
  Shield,
  Key,
  Check,
  X,
} from "lucide-react";
import { toast } from "react-hot-toast";

export default function RoleForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [permissions, setPermissions] = useState({
    dashboard: { view: false, export: false },
    users: { view: false, create: false, edit: false, delete: false, enable_disable: false },
    profiles: { view: false, create: false, edit: false, delete: false },
    blogs: { view: false, create: false, edit: false, delete: false, feature: false },
    packages: { view: false, create: false, edit: false, delete: false, toggle_active: false },
    payments: { view: false, create: false, edit: false, update_status: false },
    tickets: { view: false, create: false, edit: false, assign: false, update_status: false, add_comments: false },
    roles: { view: false, create: false, edit: false, delete: false },
    audit_logs: { view: false, cleanup: false },
  });

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    is_active: true,
  });

  useEffect(() => {
    if (id) fetchRole();
  }, [id]);

  const fetchRole = async () => {
    try {
      setLoading(true);
      const data = await rolesApi.getById(id);
      setFormData({
        name: data.name || "",
        description: data.description || "",
        is_active: data.is_active ?? true,
      });
      if (data.permissions) {
        setPermissions(prev => ({ ...prev, ...data.permissions }));
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load role");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const payload = { ...formData, permissions };
      if (id) {
        await rolesApi.update(id, payload);
        toast.success("Role updated successfully");
      } else {
        await rolesApi.create(payload);
        toast.success("New role established");
      }
      navigate("/manage-roles");
    } catch (err) {
      const msg = err.response?.data?.message || "Operation failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionChange = (category, permission, value) => {
    setPermissions(prev => ({
      ...prev,
      [category]: { ...prev[category], [permission]: value },
    }));
  };

  const handleSelectAll = (category, select) => {
    const updated = Object.keys(permissions[category]).reduce((acc, perm) => {
      acc[perm] = select;
      return acc;
    }, {});
    setPermissions(prev => ({ ...prev, [category]: updated }));
  };

  const permissionCategories = [
    { key: 'dashboard', label: 'Analytics', icon: '📊', desc: 'Control access to data insights' },
    { key: 'users', label: 'User Mgmt', icon: '👥', desc: 'Manage account access' },
    { key: 'profiles', label: 'Profiles', icon: '👤', desc: 'Identity & verification' },
    { key: 'blogs', label: 'Content', icon: '📝', desc: 'Articles and featured news' },
    { key: 'packages', label: 'Products', icon: '📦', desc: 'Subscription packages' },
    { key: 'payments', label: 'Finance', icon: '💰', desc: 'Transactions & billing' },
    { key: 'tickets', label: 'Support', icon: '🎫', desc: 'Helpdesk & assignments' },
    { key: 'roles', label: 'Security', icon: '🛡️', desc: 'System level permissions' },
    { key: 'audit_logs', label: 'Compliance', icon: '📋', desc: 'Track administrative actions' },
  ];

  if (loading && id) {
    return (
      <div className="flex flex-col justify-center items-center py-24 space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
        <p className="text-gray-500 font-medium">Fetching profile details...</p>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto p-4 space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/manage-roles")}
            className="p-3 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 hover:bg-gray-50 transition-all shadow-sm"
          >
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              {id ? "Edit Privilege" : "Construct Role"}
            </h1>
            <p className="text-gray-500 text-sm font-medium flex items-center gap-1">
              <Shield size={14} className="text-indigo-500" /> Configurable Security Layers
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Settings */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 p-8 shadow-sm space-y-6">
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">
                    Identity Label
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl px-5 py-4 text-lg font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                    placeholder="e.g. Senior Moderator"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">
                    Strategic Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl px-5 py-4 text-sm font-medium focus:ring-2 focus:ring-indigo-500 transition-all"
                    placeholder="Describe the scope of this role's authority..."
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-indigo-200 dark:shadow-none relative overflow-hidden">
               <Shield className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10" />
               <h3 className="text-xl font-black mb-2">Status</h3>
               <p className="text-indigo-100 text-sm mb-6 font-medium">Toggle visibility and assignment availability.</p>
               <div className="flex items-center justify-between bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
                  <span className="font-bold">Active Protocol</span>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, is_active: !formData.is_active })}
                    className={`p-1 rounded-full w-12 transition-colors ${formData.is_active ? 'bg-emerald-400' : 'bg-white/20'}`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full transition-transform ${formData.is_active ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
               </div>
            </div>
          </div>
        </div>

        {/* Permission Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 px-2">
            <Key size={18} className="text-indigo-600" />
            <h2 className="text-xl font-black text-gray-900 dark:text-white">Capability Mapping</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {permissionCategories.map((cat) => (
              <div key={cat.key} className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm group">
                <div className="p-5 border-b border-gray-50 dark:border-gray-800 bg-gray-50/30 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{cat.icon}</span>
                    <div>
                      <h4 className="font-black text-gray-900 dark:text-white text-sm uppercase tracking-tight">{cat.label}</h4>
                      <p className="text-[10px] text-gray-400 font-bold uppercase">{cat.desc}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => handleSelectAll(cat.key, true)} className="p-1.5 text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors"><Check size={14} /></button>
                    <button type="button" onClick={() => handleSelectAll(cat.key, false)} className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"><X size={14} /></button>
                  </div>
                </div>
                <div className="p-5 space-y-3">
                  {Object.entries(permissions[cat.key]).map(([perm, val]) => (
                    <div key={perm} className="flex items-center justify-between group/row">
                      <span className="text-xs font-bold text-gray-500 group-hover/row:text-indigo-600 transition-colors uppercase tracking-tighter">
                        {perm.replace(/_/g, ' ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => handlePermissionChange(cat.key, perm, !val)}
                        className={`w-8 h-4 rounded-full relative transition-colors ${val ? 'bg-indigo-500' : 'bg-gray-200 dark:bg-gray-800'}`}
                      >
                        <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${val ? 'left-4.5' : 'left-0.5'}`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Bar */}
        <div className="sticky bottom-6 flex gap-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl p-4 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-2xl z-10">
          <button
            type="button"
            onClick={() => navigate("/manage-roles")}
            className="flex-1 py-4 px-6 rounded-2xl font-black text-gray-500 hover:bg-gray-50 transition-all uppercase tracking-widest text-xs"
          >
            Abort Changes
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white py-4 px-6 rounded-2xl font-black shadow-lg shadow-indigo-200 dark:shadow-none transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-xs active:scale-95 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
            {id ? "Commit Updates" : "Initialize Role"}
          </button>
        </div>
      </form>

      {error && (
        <div className="fixed top-24 right-6 animate-in slide-in-from-right duration-300">
           <div className="bg-rose-500 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 font-bold">
              <AlertCircle size={20} />
              {error}
           </div>
        </div>
      )}
    </div>
  );
}