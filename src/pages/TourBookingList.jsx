import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toursApi } from "../lib/api-client";
import { useToast } from "../contexts/ToastContext";
import { 
  Receipt, 
  Search, 
  Filter, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  IndianRupee, 
  Users, 
  CalendarDays,
  ExternalLink,
  ArrowUpRight
} from "lucide-react";

const TourBookingList = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    confirmed: 0,
    cancelled: 0,
    completed: 0,
    revenue: 0,
  });

  const [filters, setFilters] = useState({
    search: "",
    booking_status: "",
    payment_status: "",
    from_date: "",
    to_date: "",
  });

  useEffect(() => {
    loadBookings();
    loadStats();
  }, [filters]);

  const loadBookings = async () => {
    try {
      setLoading(true);
      const data = await toursApi.getUserBookings({
        status: filters.booking_status || undefined,
      });
      setBookings(data || []);
    } catch (error) {
      showToast("Error loading bookings", "error");
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await toursApi.getTourStats();
      setStats({
        total: data.confirmed_bookings + data.completed_bookings,
        confirmed: data.confirmed_bookings,
        cancelled: 0, 
        completed: data.completed_bookings,
        revenue: data.total_revenue,
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleStatusUpdate = async (bookingId, newStatus) => {
    try {
      await toursApi.updateBookingStatus(bookingId, { status: newStatus });
      showToast(`Booking ${newStatus.toLowerCase()} successfully`, "success");
      loadBookings();
      loadStats();
    } catch (error) {
      showToast("Error updating status", "error");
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

  return (
    <div className="w-full  mx-auto p-4 sm:p-6 space-y-8 animate-in fade-in duration-500">
      
      {/* HEADER & REVENUE OVERVIEW */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
            Tour Bookings
          </h1>
          <p className="text-gray-500 font-medium">Monitor reservations and financial performance</p>
        </div>
        
        <div className="flex items-center gap-3 bg-white dark:bg-gray-800 p-2 pr-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="p-3 bg-purple-600 rounded-xl text-white shadow-lg shadow-purple-200 dark:shadow-none">
            <IndianRupee size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Lifetime Revenue</p>
            <p className="text-xl font-black text-gray-900 dark:text-white">{formatCurrency(stats.revenue)}</p>
          </div>
        </div>
      </div>

      {/* MINI STATS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatWidget label="Confirmed" value={stats.confirmed} icon={<CheckCircle2 size={16}/>} color="emerald" />
        <StatWidget label="Completed" value={stats.completed} icon={<ArrowUpRight size={16}/>} color="blue" />
        <StatWidget label="Cancelled" value={stats.cancelled} icon={<XCircle size={16}/>} color="rose" />
        <StatWidget label="Total Volume" value={stats.total} icon={<Clock size={16}/>} color="amber" />
      </div>

      {/* FILTER BAR */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search reference or tour..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border-none rounded-xl text-sm focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <select 
            name="booking_status"
            value={filters.booking_status}
            onChange={handleFilterChange}
            className="bg-gray-50 dark:bg-gray-900 border-none rounded-xl py-2 px-4 text-sm font-bold text-gray-600 focus:ring-2 focus:ring-purple-500"
          >
            <option value="">All Statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PENDING">Pending</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
          <input 
            type="date"
            name="from_date"
            value={filters.from_date}
            onChange={handleFilterChange}
            className="bg-gray-50 dark:bg-gray-900 border-none rounded-xl py-2 px-4 text-sm font-bold text-gray-600 focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      {/* BOOKINGS TABLE */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-700">
                <th className="px-6 py-4 text-[11px] font-black uppercase text-gray-400 tracking-widest">Reference / Date</th>
                <th className="px-6 py-4 text-[11px] font-black uppercase text-gray-400 tracking-widest">Tour Details</th>
                <th className="px-6 py-4 text-[11px] font-black uppercase text-gray-400 tracking-widest">Amount</th>
                <th className="px-6 py-4 text-[11px] font-black uppercase text-gray-400 tracking-widest">Status</th>
                <th className="px-6 py-4 text-right text-[11px] font-black uppercase text-gray-400 tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-20 text-center">
                    <div className="inline-block w-8 h-8 border-4 border-purple-100 border-t-purple-600 rounded-full animate-spin"></div>
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-20 text-center text-gray-400 font-medium">No bookings found for this criteria.</td>
                </tr>
              ) : (
                bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50/80 dark:hover:bg-gray-900/40 transition-colors group">
                    <td className="px-6 py-4">
                      <p className="text-sm font-black text-gray-900 dark:text-white">#{booking.booking_reference}</p>
                      <p className="text-[11px] font-bold text-gray-400 uppercase">{formatDate(booking.created_at)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-gray-800 dark:text-gray-200 group-hover:text-purple-600 transition-colors">
                        {booking.tour_name}
                      </p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="flex items-center gap-1 text-[11px] font-bold text-gray-400"><Users size={10}/> {booking.total_participants}</span>
                        <span className="flex items-center gap-1 text-[11px] font-bold text-gray-400"><CalendarDays size={10}/> {formatDate(booking.departure_date)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-black text-gray-900 dark:text-white">{formatCurrency(booking.final_amount)}</p>
                      <span className={`text-[10px] font-black px-1.5 py-0.5 rounded uppercase ${getPaymentStatusClass(booking.payment_status)}`}>
                        {booking.payment_status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={booking.booking_status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {booking.booking_status === 'PENDING' && (
                          <button 
                            onClick={() => handleStatusUpdate(booking.id, "CONFIRMED")}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Confirm Booking"
                          >
                            <CheckCircle2 size={18} />
                          </button>
                        )}
                        <Link 
                          to={`/tour-bookings/${booking.id}`}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <ExternalLink size={18} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- HELPERS ---

const StatWidget = ({ label, value, icon, color }) => {
  const styles = {
    emerald: "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800/20",
    blue: "text-blue-600 bg-blue-50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-800/20",
    rose: "text-rose-600 bg-rose-50 dark:bg-rose-900/10 border-rose-100 dark:border-rose-800/20",
    amber: "text-amber-600 bg-amber-50 dark:bg-amber-900/10 border-amber-100 dark:border-amber-800/20",
  };
  return (
    <div className={`p-4 rounded-2xl border ${styles[color]} flex items-center justify-between`}>
      <div>
        <p className="text-[10px] font-black uppercase opacity-60 tracking-wider mb-1">{label}</p>
        <p className="text-xl font-black">{value}</p>
      </div>
      <div className="opacity-40">{icon}</div>
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const config = {
    CONFIRMED: "bg-emerald-100 text-emerald-700 border-emerald-200",
    CANCELLED: "bg-rose-100 text-rose-700 border-rose-200",
    COMPLETED: "bg-blue-100 text-blue-700 border-blue-200",
    PENDING: "bg-amber-100 text-amber-700 border-amber-200",
  };
  return (
    <span className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-tight rounded-full border ${config[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
};

const getPaymentStatusClass = (status) => {
  if (status === 'PAID') return "bg-emerald-50 text-emerald-600";
  if (status === 'PENDING') return "bg-amber-50 text-amber-600";
  return "bg-rose-50 text-rose-600";
};

export default TourBookingList;