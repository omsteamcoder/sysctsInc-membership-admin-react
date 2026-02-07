import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toursApi } from "../lib/api-client";
import { useToast } from "../contexts/ToastContext";
import {
  Bus,
  LayoutGrid,
  ClipboardList,
  MapPin,
  TrendingUp,
  PlusCircle,
  FolderPlus,
  ChevronRight,
  Loader2,
  DollarSign,
  ArrowUpRight,
  Clock,
} from "lucide-react";

const TourDashboard = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    active_tours: 0,
    active_categories: 0,
    active_destinations: 0,
    confirmed_bookings: 0,
    completed_bookings: 0,
    total_revenue: 0,
    recent_bookings: [],
  });

  const quickActions = [
    {
      label: "Create Tour",
      path: "/tour-packages/create",
      icon: <PlusCircle size={20} />,
      color: "from-blue-500 to-blue-600",
      shadow: "shadow-blue-200",
    },
    {
      label: "Add Category",
      path: "/tour-categories/create",
      icon: <FolderPlus size={20} />,
      color: "from-emerald-500 to-emerald-600",
      shadow: "shadow-emerald-200",
    },
    {
      label: "Bookings",
      path: "/tour-bookings",
      icon: <ClipboardList size={20} />,
      color: "from-purple-500 to-purple-600",
      shadow: "shadow-purple-200",
    },
    {
      label: "Destinations",
      path: "/tour-destinations",
      icon: <MapPin size={20} />,
      color: "from-amber-500 to-amber-600",
      shadow: "shadow-amber-200",
    },
  ];

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const tourStats = await toursApi.getTourStats();
      const bookings = await toursApi.getUserBookings({ limit: 5 });

      setStats({
        ...tourStats.stats,
        recent_bookings: bookings.slice(0, 5),
      });
    } catch (error) {
      showToast("Error loading dashboard data", "error");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-indigo-100 dark:border-indigo-900/50 rounded-full"></div>
          <div className="absolute top-0 left-0 w-16 h-16 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
        </div>
        <p className="mt-4 text-gray-500 font-medium animate-pulse">
          Analyzing tour data...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto p-4 sm:p-6 space-y-8 00">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl text-white shadow-xl">
            <TrendingUp size={24} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              Tour Analytics
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              Real-time overview of your travel operations
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full text-xs font-bold">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            Live System
          </span>
        </div>
      </div>

      {/* STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Active Tours"
          value={stats.active_tours}
          icon={<Bus size={22} />}
          trend="Current Packages"
          color="blue"
          link="/tour-packages"
        />
        <StatCard
          title="Confirmed Bookings"
          value={stats.confirmed_bookings}
          icon={<ClipboardList size={22} />}
          trend="Last 30 days"
          color="emerald"
          link="/tour-bookings"
        />
        <StatCard
          title="Total Revenue"
          value={formatCurrency(stats.total_revenue)}
          icon={<DollarSign size={22} />}
          trend="Gross Earnings"
          color="purple"
          link="/tour-bookings"
        />
        <StatCard
          title="Destinations"
          value={stats.active_destinations}
          icon={<MapPin size={22} />}
          trend="Global Reach"
          color="amber"
          link="/tour-destinations"
        />
      </div>

      {/* QUICK ACTIONS & RECENT ACTIVITY WRAPPER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* QUICK ACTIONS */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
              <PlusCircle size={20} className="text-indigo-500" />
              Quick Actions
            </h2>
            <div className="grid grid-cols-1 gap-3">
              {quickActions.map((action, idx) => (
                <Link
                  key={idx}
                  to={action.path}
                  className="group flex items-center p-3 rounded-2xl border border-gray-100 dark:border-gray-700 hover:border-indigo-200 dark:hover:border-indigo-900 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-all"
                >
                  <div
                    className={`p-2.5 bg-gradient-to-r ${action.color} rounded-xl text-white shadow-md group-hover:scale-110 transition-transform`}
                  >
                    {action.icon}
                  </div>
                  <span className="ml-4 font-bold text-gray-700 dark:text-gray-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {action.label}
                  </span>
                  <ChevronRight
                    size={18}
                    className="ml-auto text-gray-300 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* RECENT BOOKINGS TABLE */}
        <div className="lg:col-span-8">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl overflow-hidden shadow-sm">
            <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Clock size={20} className="text-indigo-500" />
                Recent Bookings
              </h2>
              <Link
                to="/tour-bookings"
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                View All
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 dark:bg-gray-900/20">
                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      ID & Tour
                    </th>
                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400 hidden sm:table-cell">
                      Date
                    </th>
                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400 text-right">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {stats.recent_bookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="hover:bg-gray-50/50 dark:hover:bg-gray-900/10 transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 transition-colors">
                            {booking.booking_reference}
                          </span>
                          <span className="text-xs text-gray-500 truncate max-w-[150px] sm:max-w-[200px]">
                            {booking.tour_name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden sm:table-cell text-sm text-gray-500 font-medium">
                        {formatDate(booking.created_at)}
                      </td>
                      <td className="px-6 py-4 text-sm font-black text-gray-900 dark:text-white">
                        {formatCurrency(booking.final_amount)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <StatusBadge status={booking.booking_status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {stats.recent_bookings.length === 0 && (
                <div className="py-12 text-center">
                  <p className="text-gray-400 italic">No bookings found yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// HELPER COMPONENTS
const StatCard = ({ title, value, icon, trend, color, link }) => {
  const colors = {
    blue: "from-blue-500 to-indigo-600 shadow-blue-100 dark:shadow-none",
    emerald: "from-emerald-500 to-teal-600 shadow-emerald-100 dark:shadow-none",
    purple: "from-purple-500 to-indigo-700 shadow-purple-100 dark:shadow-none",
    amber: "from-amber-400 to-orange-600 shadow-amber-100 dark:shadow-none",
  };

  return (
    <div className="group relative bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
            {title}
          </p>
          <h3 className="text-2xl font-black text-gray-900 dark:text-white">
            {value}
          </h3>
        </div>
        <div
          className={`p-3 bg-gradient-to-br ${colors[color]} rounded-2xl text-white shadow-lg`}
        >
          {icon}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-[11px] font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1">
          <ArrowUpRight size={12} className="text-emerald-500" />
          {trend}
        </span>
        <Link
          to={link}
          className="p-1 rounded-full bg-gray-50 dark:bg-gray-700 text-gray-400 hover:text-indigo-600 transition-colors"
        >
          <ChevronRight size={16} />
        </Link>
      </div>
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const styles = {
    CONFIRMED:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400",
    CANCELLED:
      "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-400",
    PENDING:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400",
  };

  return (
    <span
      className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${styles[status] || styles.PENDING}`}
    >
      {status}
    </span>
  );
};

export default TourDashboard;
