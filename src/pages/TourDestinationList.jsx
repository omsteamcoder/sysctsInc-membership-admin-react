import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toursApi } from "../lib/api-client";
import { useToast } from "../contexts/ToastContext";
import {
  MapPin,
  Plus,
  Search,
  Trash2,
  Edit3,
  Eye,
  EyeOff,
  MoreHorizontal,
  Navigation,
  ArrowUpDown,
  Image as ImageIcon,
} from "lucide-react";

const TourDestinationList = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [destinations, setDestinations] = useState([]);
  const [filters, setFilters] = useState({
    search: "",
    is_active: "",
    sort_by: "name",
    sort_order: "asc",
  });

  useEffect(() => {
    loadDestinations();
  }, [filters]);

  const loadDestinations = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.is_active) params.is_active = filters.is_active === "true";
      if (filters.search) params.search = filters.search;

      const data = await toursApi.getAllDestinations(params);
      setDestinations(data);
    } catch (error) {
      showToast("Error loading destinations", "error");
      setDestinations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggleActive = async (id, currentStatus) => {
    try {
      await toursApi.toggleDestinationActive(id);
      showToast(
        `Destination ${currentStatus ? "hidden" : "published"}`,
        "success",
      );
      loadDestinations();
    } catch (error) {
      showToast("Error updating status", "error");
    }
  };

  const handleDelete = async (id) => {
    if (
      window.confirm(
        "Delete this destination? It will be removed from all associated tours.",
      )
    ) {
      try {
        await toursApi.deleteDestination(id);
        showToast("Destination deleted", "success");
        loadDestinations();
      } catch (error) {
        showToast("Error deleting destination", "error");
      }
    }
  };

  return (
    <div className="w-full  mx-auto p-4 sm:p-6 space-y-8 animate-in fade-in duration-500">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl text-white shadow-lg">
            <Navigation size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              Tour Destinations
            </h1>
            <p className="text-sm text-gray-500 font-medium">
              Manage global locations and regional hotspots
            </p>
          </div>
        </div>
        <Link
          to="/tour-destinations/create"
          className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-bold shadow-md transition-all active:scale-95"
        >
          <Plus size={20} />
          <span>Add Destination</span>
        </Link>
      </div>

      {/* FILTER BAR */}
      <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-2 shadow-sm flex flex-col md:flex-row gap-2">
        <div className="flex-1 relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            name="search"
            placeholder="Search destinations..."
            className="w-full pl-11 pr-4 py-2.5 bg-transparent border-none focus:ring-0 text-sm font-medium text-gray-700 dark:text-gray-200"
            value={filters.search}
            onChange={handleFilterChange}
          />
        </div>
        <div className="flex gap-2 border-t md:border-t-0 md:border-l border-gray-100 dark:border-gray-700 p-2 md:pl-4">
          <select
            name="is_active"
            value={filters.is_active}
            onChange={handleFilterChange}
            className="bg-gray-50 dark:bg-gray-900 border-none rounded-lg py-1.5 px-3 text-xs font-bold text-gray-600 dark:text-gray-400 focus:ring-1 focus:ring-emerald-500"
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
          <select
            name="sort_by"
            value={filters.sort_by}
            onChange={handleFilterChange}
            className="bg-gray-50 dark:bg-gray-900 border-none rounded-lg py-1.5 px-3 text-xs font-bold text-gray-600 dark:text-gray-400 focus:ring-1 focus:ring-emerald-500"
          >
            <option value="name">Sort: Name</option>
            <option value="display_order">Sort: Order</option>
            <option value="created_at">Sort: Newest</option>
          </select>
        </div>
      </div>

      {/* GRID */}
      {loading ? (
        <div className="py-24 flex flex-col items-center">
          <div className="w-10 h-10 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin"></div>
        </div>
      ) : destinations.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 dark:bg-gray-900/40 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-800">
          <MapPin size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-bold text-gray-600">
            No destinations found
          </h3>
          <p className="text-sm text-gray-400 mt-1">
            Try a different search or add a new one.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {destinations.map((dest) => (
            <DestinationCard
              key={dest.id}
              dest={dest}
              onToggle={handleToggleActive}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const DestinationCard = ({ dest, onToggle, onDelete }) => (
  <div className="group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300">
    <div className="relative h-48">
      {dest.image_url ? (
        <img
          src={`${import.meta.env.VITE_API_IMG_URL}${dest.image_url}`}
          alt={dest.name}
          className="w-full h-full object-cover "
        />
      ) : (
        <div className="w-full h-full bg-gray-100 dark:bg-gray-900 flex items-center justify-center text-gray-300">
          <ImageIcon size={40} />
        </div>
      )}
      <div className="" />

      {/* Top Overlay */}
      <div className="absolute top-3 right-3">
        <div className="bg-white/90 backdrop-blur-md px-2 py-1 rounded-lg shadow-sm flex items-center gap-1">
          <ArrowUpDown size={12} className="text-emerald-600" />
          <span className="text-[10px] font-black text-gray-700 uppercase">
            {dest.display_order}
          </span>
        </div>
      </div>

      {/* Bottom Overlay */}
      <div className="absolute bottom-4 left-4 right-4">
        <h3 className="text-xl font-black text-white truncate drop-shadow-md">
          {dest.name}
        </h3>
        <p className="text-emerald-400 text-[11px] font-bold uppercase tracking-widest flex items-center gap-1">
          <MapPin size={10} /> /{dest.slug}
        </p>
      </div>
    </div>

    <div className="p-5">
      <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 font-medium leading-relaxed min-h-[40px]">
        {dest.description || "No description provided for this destination."}
      </p>

      <div className="mt-6 flex items-center justify-between">
        <div className="flex gap-2">
          <Link
            to={`/tour-destinations/${dest.id}`}
            className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700/50 hover:bg-emerald-50 text-gray-600 dark:text-gray-300 hover:text-emerald-600 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border border-transparent hover:border-emerald-100"
          >
            <Edit3 size={14} /> Edit
          </Link>
          <button
            onClick={() => onToggle(dest.id, dest.is_active)}
            className={`p-2 rounded-xl transition-all ${dest.is_active ? "text-blue-500 hover:bg-blue-50" : "text-gray-400 hover:bg-gray-50"}`}
            title={dest.is_active ? "Hide Destination" : "Publish Destination"}
          >
            {dest.is_active ? <Eye size={18} /> : <EyeOff size={18} />}
          </button>
        </div>

        <button
          onClick={() => onDelete(dest.id)}
          className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  </div>
);

export default TourDestinationList;
