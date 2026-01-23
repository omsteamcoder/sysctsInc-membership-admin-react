import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { plansApi } from "../lib/api-client";
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  Loader2,
  AlertCircle,
  Package,
  DollarSign,
  Calendar,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";

export function PackageList() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [toggleLoading, setToggleLoading] = useState(null);

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await plansApi.getAll();
      setPackages(data || []);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || "Failed to load packages";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (id, currentStatus) => {
    try {
      setToggleLoading(id);
      await plansApi.toggleActive(id);
      setPackages(packages.map(pkg => 
        pkg.id === id ? { ...pkg, is_active: !currentStatus } : pkg
      ));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update package");
    } finally {
      setToggleLoading(null);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      setDeleteLoading(id);
      await plansApi.delete(id);
      setPackages(packages.filter(pkg => pkg.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete package");
    } finally {
      setDeleteLoading(null);
    }
  };

  const filteredPackages = packages.filter(pkg => {
    const matchesSearch = pkg?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pkg?.type?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !typeFilter || pkg?.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const packageTypes = [...new Set(packages.map(pkg => pkg?.type).filter(Boolean))];
  const activePackages = packages.filter(pkg => pkg.is_active).length;

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 text-indigo-600" />
        <span className="ml-2 text-gray-500 dark:text-gray-400">Loading catalog...</span>
      </div>
    );
  }

  return (
    <div className="mb-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Package Management</h1>
          <p className="text-gray-500 font-medium">Configure and manage membership tiers</p>
        </div>
        <Link
          to="/add-package"
          className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-indigo-700 flex items-center gap-2 shadow-lg shadow-indigo-100 dark:shadow-none"
        >
          <Plus className="w-5 h-5" />
          Create Package
        </Link>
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
          { label: 'Total Tiers', value: packages.length, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-500/10' },
          { label: 'Published', value: activePackages, icon: ToggleRight, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
          { label: 'Categories', value: packageTypes.length, icon: Filter, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-500/10' },
          { label: 'Avg Value', value: `₹${packages.length > 0 ? (packages.reduce((sum, pkg) => sum + parseFloat(pkg.price), 0) / packages.length).toFixed(0) : '0'}`, icon: DollarSign, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-500/10' }
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</h3>
                <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                <stat.icon size={24} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 p-6 mb-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by name or type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl pl-12 py-3 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl py-3 px-4 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Categories</option>
            {packageTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>

          <button
            onClick={() => { setSearchTerm(""); setTypeFilter(""); }}
            className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 font-bold py-3 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPackages.length === 0 ? (
          <div className="col-span-full text-center py-20 bg-white dark:bg-gray-900 rounded-[3rem] border-2 border-dashed border-gray-100 dark:border-gray-800">
            <Package className="mx-auto text-gray-200 dark:text-gray-800 mb-4" size={48} />
            <p className="text-gray-500 font-bold">No packages match your search</p>
          </div>
        ) : (
          filteredPackages.map(pkg => (
            <div
              key={pkg.id}
              className="group bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 p-8 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-50 dark:bg-indigo-500/10 px-3 py-1 rounded-full">
                    {pkg.type}
                  </span>
                  <h3 className="text-xl font-black text-gray-900 dark:text-white mt-3 leading-tight">{pkg.name}</h3>
                  <p className="text-xs font-bold text-gray-400 mt-1">#UID-{pkg.id}</p>
                </div>
                
                <button
                  onClick={() => handleToggleActive(pkg.id, pkg.is_active)}
                  disabled={toggleLoading === pkg.id}
                  className={`p-2 rounded-xl border ${pkg.is_active ? 'border-emerald-100 text-emerald-500 bg-emerald-50/50' : 'border-gray-100 text-gray-400 bg-gray-50/50'} dark:border-gray-800`}
                >
                  {toggleLoading === pkg.id ? <Loader2 className="w-5 h-5" /> : pkg.is_active ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                </button>
              </div>

              <div className="flex items-center gap-4 mb-8">
                <div className="flex-1 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-3xl">
                  <p className="text-[9px] font-black text-gray-400 uppercase mb-1">Price</p>
                  <p className="text-lg font-black text-gray-900 dark:text-white">₹{parseFloat(pkg.price).toLocaleString()}</p>
                </div>
                <div className="flex-1 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-3xl">
                  <p className="text-[9px] font-black text-gray-400 uppercase mb-1">Validity</p>
                  <p className="text-lg font-black text-gray-900 dark:text-white">{pkg.validity_months} Mo</p>
                </div>
              </div>

              <div className="flex gap-3 mt-auto">
                <Link
                  to={`/edit-package/${pkg.id}`}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-2xl font-bold hover:bg-indigo-600 hover:text-white"
                >
                  <Edit size={16} /> Edit
                </Link>

                <button
                  onClick={() => handleDelete(pkg.id, pkg.name)}
                  disabled={deleteLoading === pkg.id}
                  className="px-4 py-3 bg-rose-50 dark:bg-rose-900/20 text-rose-600 rounded-2xl font-bold hover:bg-rose-600 hover:text-white"
                >
                  {deleteLoading === pkg.id ? <Loader2 className="w-5 h-5" /> : <Trash2 size={18} />}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-8 flex justify-between items-center px-4">
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
          Found {filteredPackages.length} active listings
        </p>
      </div>
    </div>
  );
}