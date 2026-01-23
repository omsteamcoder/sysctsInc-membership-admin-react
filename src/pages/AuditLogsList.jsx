import { useState, useEffect } from "react";
import { auditLogsApi } from "../lib/api-client";
import {
  Search,
  Filter,
  Loader2,
  AlertCircle,
  Clock,
  User,
  Activity,
  Trash2,
  Eye,
  BarChart3,
  Calendar,
  Shield,
} from "lucide-react";

export function AuditLogsList() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [stats, setStats] = useState({
    total: 0,
    recent: 0,
    mostActiveAdmin: '',
    topAction: '',
  });

  useEffect(() => {
    fetchLogs();
    fetchStats();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const data = await auditLogsApi.getAll();
      setLogs(data.logs || data); 
      if (data.total !== undefined) {
         setStats(prev => ({ ...prev, total: data.total }));
      }
      setError("");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || err.message || "Failed to load audit logs";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const recent = await auditLogsApi.getRecent();
      const actions = await auditLogsApi.getActionsStats();
      const mostActive = await auditLogsApi.getMostActive();
      
      setStats({
        total: logs.length,
        recent: recent?.length || 0,
        mostActiveAdmin: mostActive?.admin_name || 'None',
        topAction: actions?.[0]?.action || 'None',
      });
    } catch (err) {
      console.error("Error fetching audit stats:", err);
    }
  };

  const handleCleanup = async () => {
    if (!confirm("Are you sure you want to cleanup old audit logs? This action cannot be undone.")) {
      return;
    }
    try {
      await auditLogsApi.cleanup();
      fetchLogs();
      fetchStats();
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to cleanup logs";
      alert(errorMessage);
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log?.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log?.details?.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
      log?.admin_id?.toString().includes(searchTerm) ||
      log?.target_user_id?.toString().includes(searchTerm);
    
    const matchesAction = !actionFilter || log?.action === actionFilter;
    
    const logDate = new Date(log.created_at);
    const matchesDate = 
      (!dateRange.start || logDate >= new Date(dateRange.start)) &&
      (!dateRange.end || logDate <= new Date(dateRange.end + 'T23:59:59'));
    
    return matchesSearch && matchesAction && matchesDate;
  });

  const getActionColor = (action) => {
    if (action.includes('CREATE') || action.includes('ADD')) return 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-200';
    if (action.includes('UPDATE') || action.includes('EDIT')) return 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-200';
    if (action.includes('DELETE') || action.includes('REMOVE')) return 'bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-200';
    if (action.includes('LOGIN') || action.includes('ACCESS')) return 'bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-200';
    return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
  };

  const formatDetails = (details) => {
    if (!details) return 'No details';
    if (typeof details === 'string') return details;
    if (typeof details === 'object') return JSON.stringify(details, null, 2);
    return String(details);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 text-indigo-600" />
        <span className="ml-2 text-gray-500 dark:text-gray-400">Loading audit logs...</span>
      </div>
    );
  }

  return (
    <div className="mb-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Audit Logs</h1>
          <p className="text-gray-500 font-medium">System activity and security records</p>
        </div>
        <button
          onClick={handleCleanup}
          className="bg-rose-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-rose-700 flex items-center gap-2 shadow-lg shadow-rose-200 dark:shadow-none transition-transform active:scale-95"
        >
          <Trash2 className="w-4 h-4" />
          Purge History
        </button>
      </div>

      {error && (
        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 text-rose-600 dark:text-rose-400 px-4 py-3 rounded-2xl mb-6 flex items-center gap-2 font-medium">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Logs', value: stats.total, icon: Activity, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
          { label: 'Recent (24h)', value: stats.recent, icon: Clock, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
          { label: 'Top Admin', value: stats.mostActiveAdmin, icon: Shield, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-500/10' },
          { label: 'Primary Action', value: stats.topAction, icon: BarChart3, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' }
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</h3>
                <p className={`text-xl font-bold mt-1 truncate ${stat.color === 'text-blue-500' ? 'text-gray-900 dark:text-white' : stat.color}`}>
                  {stat.value}
                </p>
              </div>
              <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                <stat.icon size={24} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters Section */}
      <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 p-6 mb-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Search Records</label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="ID, Action, User..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl pl-12 py-3 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Action Type</label>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl py-3 px-4 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Categories</option>
              <option value="CREATE">Create</option>
              <option value="UPDATE">Update</option>
              <option value="DELETE">Delete</option>
              <option value="LOGIN">Login</option>
              <option value="LOGOUT">Logout</option>
              <option value="ACCESS">Access</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">From Date</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl py-3 px-4 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">To Date</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl py-3 px-4 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-50 dark:border-gray-800">
                {['ID', 'Action', 'Entity', 'Target', 'Details', 'Timestamp', ''].map((head) => (
                  <th key={head} className="text-left py-5 px-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-gray-400 font-medium">No logs match your criteria</td>
                </tr>
              ) : (
                filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                    <td className="py-4 px-6 font-bold text-gray-400 text-xs">#{log.id}</td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-lg text-[10px] font-black tracking-tighter uppercase ${getActionColor(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <User size={14} className="text-gray-400" />
                        <span className="text-sm font-bold text-gray-700 dark:text-gray-200">
                          {log.admin_id ? `Admin ${log.admin_id}` : 'System'}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                        {log.target_user_id ? `User ${log.target_user_id}` : '—'}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="max-w-[200px] truncate text-xs text-gray-500 dark:text-gray-400 font-medium">
                        {formatDetails(log.details)}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{new Date(log.created_at).toLocaleDateString()}</span>
                        <span className="text-[10px] font-bold text-gray-400">{new Date(log.created_at).toLocaleTimeString()}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => alert(JSON.stringify(log.details, null, 2))}
                        className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg"
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between px-4">
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
          Displaying {filteredLogs.length} of {logs.length} records
        </p>
      </div>
    </div>
  );
}