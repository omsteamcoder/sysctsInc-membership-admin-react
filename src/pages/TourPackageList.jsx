import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toursApi } from "../lib/api-client";
import { useToast } from "../contexts/ToastContext";
import {
  Search,
  Plus,
  Filter,
  Map,
  Clock,
  Users,
  Star,
  Edit3,
  Calendar,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  MoreVertical,
  Settings2,
} from "lucide-react";

const TourPackageList = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [tours, setTours] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: "",
    category_id: "",
    is_active: "",
    is_featured: "",
    sort_by: "created_at",
    sort_order: "desc",
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 9, // Changed to 9 for better 3-column grid symmetry
  });

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadTours();
  }, [filters, pagination.currentPage]);

  const loadCategories = async () => {
    try {
      const data = await toursApi.getAllCategories(false);
      setCategories(data || []);
    } catch (error) {
      showToast("Error loading categories", "error");
    }
  };

  const loadTours = async () => {
    try {
      setLoading(true);
      const params = {
        ...filters,
        limit: pagination.itemsPerPage,
        offset: (pagination.currentPage - 1) * pagination.itemsPerPage,
        noCache: true,
      };

      Object.keys(params).forEach((key) => {
        if (params[key] === "" || params[key] === undefined) delete params[key];
      });

      const data = await toursApi.getAllPackages(params);
      setTours(data);

      if (data.length > 0) {
        setPagination((prev) => ({
          ...prev,
          totalItems: data.length * 3,
          totalPages: Math.ceil((data.length * 3) / prev.itemsPerPage),
        }));
      }
    } catch (error) {
      showToast("Error loading tours", "error");
      setTours([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const resetFilters = () => {
    setFilters({
      search: "",
      category_id: "",
      is_active: "",
      is_featured: "",
      sort_by: "created_at",
      sort_order: "desc",
    });
  };

  const handleToggleActive = async (id, currentStatus) => {
    try {
      await toursApi.togglePackageActive(id);
      showToast(
        `Tour ${currentStatus ? "deactivated" : "activated"}`,
        "success",
      );
      loadTours();
    } catch (error) {
      showToast("Error updating status", "error");
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="w-full mx-auto p-4 sm:p-6 space-y-6 animate-in fade-in duration-500">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl text-white shadow-lg">
            <Map size={24} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              Tour Packages
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 font-medium">
              Manage {pagination.totalItems} itineraries across categories
            </p>
          </div>
        </div>
        <Link
          to="/tour-packages/create"
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold shadow-md hover:opacity-90 transition-all active:scale-95 text-sm"
        >
          <Plus size={18} />
          <span>Create New Tour</span>
        </Link>
      </div>

      {/* SEARCH & FILTER BAR */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-3 shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search Input */}
          <div className="flex-1 relative group">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors"
              size={18}
            />
            <input
              type="text"
              name="search"
              placeholder="Search by tour name, destination..."
              className="w-full pl-11 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900/50 text-sm font-medium border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all"
              value={filters.search}
              onChange={handleFilterChange}
            />
          </div>

          <div className="flex gap-2">
            <select
              name="category_id"
              className="flex-1 lg:w-48 bg-gray-50 dark:bg-gray-900/50 border-none rounded-xl py-2.5 px-3 text-sm font-bold text-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 appearance-none"
              value={filters.category_id}
              onChange={handleFilterChange}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2.5 rounded-xl border transition-all ${showFilters ? "bg-blue-50 border-blue-200 text-blue-600" : "bg-gray-50 border-transparent text-gray-500"}`}
            >
              <Settings2 size={20} />
            </button>
          </div>
        </div>

        {/* Advanced Filters Drawer */}
        {showFilters && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t border-gray-100 dark:border-gray-700 animate-in slide-in-from-top-2">
            <FilterSelect
              label="Status"
              name="is_active"
              value={filters.is_active}
              onChange={handleFilterChange}
              options={[
                { v: "true", l: "Active" },
                { v: "false", l: "Inactive" },
              ]}
            />
            <FilterSelect
              label="Featured"
              name="is_featured"
              value={filters.is_featured}
              onChange={handleFilterChange}
              options={[
                { v: "true", l: "Yes" },
                { v: "false", l: "No" },
              ]}
            />
            <FilterSelect
              label="Sort By"
              name="sort_by"
              value={filters.sort_by}
              onChange={handleFilterChange}
              options={[
                { v: "created_at", l: "Date" },
                { v: "base_price", l: "Price" },
              ]}
            />
            <button
              onClick={resetFilters}
              className="text-xs font-bold text-rose-500 hover:underline text-left px-2"
            >
              Reset All
            </button>
          </div>
        )}
      </div>

      {/* TOURS GRID */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tours.map((tour) => (
            <TourCard
              key={tour.id}
              tour={tour}
              formatCurrency={formatCurrency}
              onToggleActive={handleToggleActive}
            />
          ))}
        </div>
      )}

      {/* EMPTY STATE */}
      {!loading && tours.length === 0 && (
        <div className="text-center py-20 bg-gray-50/50 dark:bg-gray-900/20 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-800">
          <Map size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-bold text-gray-600">No packages found</h3>
          <button
            onClick={resetFilters}
            className="mt-4 text-blue-600 font-bold hover:underline text-sm"
          >
            Clear your filters
          </button>
        </div>
      )}

      {/* PAGINATION */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 pt-6">
          <PageBtn
            disabled={pagination.currentPage === 1}
            onClick={() =>
              setPagination((p) => ({ ...p, currentPage: p.currentPage - 1 }))
            }
          >
            <ChevronLeft size={18} />
          </PageBtn>
          <span className="text-sm font-bold text-gray-600">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <PageBtn
            disabled={pagination.currentPage === pagination.totalPages}
            onClick={() =>
              setPagination((p) => ({ ...p, currentPage: p.currentPage + 1 }))
            }
          >
            <ChevronRight size={18} />
          </PageBtn>
        </div>
      )}
    </div>
  );
};

// --- SUB-COMPONENTS ---

const TourCard = ({ tour, formatCurrency, onToggleActive }) => (
  <div className="group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
    {/* Image Container */}
    <div className="relative h-52 overflow-hidden">
      <img
        src={`${import.meta.env.VITE_API_IMG_URL}${tour.main_image}`}
        alt={tour.name}
        className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Badges */}
      <div className="absolute top-3 left-3 flex flex-wrap gap-2">
        {tour.is_featured && (
          <span className="flex items-center gap-1 bg-amber-400 text-amber-950 px-2 py-1 rounded-lg text-[10px] font-black uppercase shadow-sm">
            <Star size={10} fill="currentColor" /> Featured
          </span>
        )}
        <span
          className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase shadow-sm ${tour.is_active ? "bg-emerald-400 text-emerald-950" : "bg-rose-400 text-rose-950"}`}
        >
          {tour.is_active ? "Active" : "Hidden"}
        </span>
      </div>

      <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-lg">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter">
          Starts from
        </p>
        <p className="text-blue-600 font-black text-sm">
          {formatCurrency(tour.base_price)}
        </p>
      </div>
    </div>

    {/* Content */}
    <div className="p-5 space-y-4">
      <div>
        <h3 className="font-bold text-gray-900 dark:text-white line-clamp-1 group-hover:text-blue-600 transition-colors">
          {tour.name}
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mt-1 font-medium leading-relaxed">
          {tour.short_description}
        </p>
      </div>

      {/* Stats Bar */}
      <div className="flex items-center justify-between py-3 border-y border-gray-50 dark:border-gray-700">
        <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 font-bold text-[11px]">
          <Clock size={14} className="text-blue-500" />
          {tour.duration_days}D/{tour.duration_nights}N
        </div>
        <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 font-bold text-[11px]">
          <Users size={14} className="text-indigo-500" />
          Min: {tour.min_participants}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <Link
          to={`/tour-packages/${tour.id}`}
          className="flex items-center justify-center gap-2 bg-gray-50 dark:bg-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-gray-600 dark:text-gray-300 hover:text-blue-600 p-2 rounded-xl text-xs font-bold transition-all"
        >
          <Edit3 size={14} /> Edit
        </Link>
        <Link
          to={`/tour-packages/${tour.id}/itinerary`}
          className="flex items-center justify-center gap-2 bg-gray-50 dark:bg-gray-700/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-gray-600 dark:text-gray-300 hover:text-emerald-600 p-2 rounded-xl text-xs font-bold transition-all"
        >
          <ClipboardList size={14} /> Itinerary
        </Link>
        <Link
          to={`/tour-packages/${tour.id}/departures`}
          className="flex items-center justify-center gap-2 bg-gray-50 dark:bg-gray-700/50 hover:bg-purple-50 dark:hover:bg-purple-900/20 text-gray-600 dark:text-gray-300 hover:text-purple-600 p-2 rounded-xl text-xs font-bold transition-all"
        >
          <Calendar size={14} /> Dates
        </Link>
        <button
          onClick={() => onToggleActive(tour.id, tour.is_active)}
          className={`flex items-center justify-center gap-2 p-2 rounded-xl text-xs font-bold transition-all ${tour.is_active ? "bg-rose-50 dark:bg-rose-900/10 text-rose-600" : "bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600"}`}
        >
          {tour.is_active ? "Disable" : "Enable"}
        </button>
      </div>
    </div>
  </div>
);

const FilterSelect = ({ label, name, value, onChange, options }) => (
  <div className="space-y-1">
    <label className="text-[10px] font-black uppercase text-gray-400 ml-1">
      {label}
    </label>
    <select
      name={name}
      className="w-full bg-gray-50 dark:bg-gray-900/50 border-none rounded-xl py-2 px-3 text-xs font-bold text-gray-700 dark:text-gray-200 focus:ring-1 focus:ring-blue-500 appearance-none"
      value={value}
      onChange={onChange}
    >
      <option value="">All</option>
      {options.map((o) => (
        <option key={o.v} value={o.v}>
          {o.l}
        </option>
      ))}
    </select>
  </div>
);

const PageBtn = ({ children, disabled, onClick }) => (
  <button
    disabled={disabled}
    onClick={onClick}
    className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
  >
    {children}
  </button>
);

export default TourPackageList;
