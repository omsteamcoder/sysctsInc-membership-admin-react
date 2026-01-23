import { useState, useEffect } from "react";
import { paymentsApi } from "../lib/api-client";
import {
  Search,
  Filter,
  Loader2,
  AlertCircle,
  DollarSign,
  CreditCard,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Download,
} from "lucide-react";

export function PaymentList() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    failed: 0,
    totalAmount: 0,
  });

  useEffect(() => {
    fetchPayments();
    fetchStats();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await paymentsApi.getAll();
      setPayments(data);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || err.message || "Failed to load payments";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await paymentsApi.getStatsSummary();
      setStats({
        total: data.total || 0,
        completed: data.completed || 0,
        pending: data.pending || 0,
        failed: data.failed || 0,
        totalAmount: data.totalAmount || 0,
      });
    } catch (err) {
      console.error("Error fetching payment stats:", err);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    if (!confirm(`Change payment status to ${newStatus}?`)) return;
    try {
      await paymentsApi.updateStatus(id, newStatus);
      fetchPayments();
      fetchStats();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update payment status");
    }
  };

  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      payment?.invoice_link?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment?.payment_method
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      payment?.user_id?.toString().includes(searchTerm);
    const matchesStatus = !statusFilter || payment?.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Updated Dynamic Status Colors for both themes
  const statusColors = {
    COMPLETED:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    PENDING:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    FAILED: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle className="w-4 h-4" />;
      case "PENDING":
        return <Clock className="w-4 h-4" />;
      case "FAILED":
        return <XCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="ml-2 text-gray-500 dark:text-gray-400">
          Loading payments...
        </span>
      </div>
    );
  }

  return (
    <div className="mb-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Payment Management
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          View and manage payment transactions
        </p>
      </div>

      {error && (
        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        {[
          {
            label: "Total",
            val: stats.total,
            icon: DollarSign,
            color: "text-blue-500",
          },
          {
            label: "Completed",
            val: stats.completed,
            icon: CheckCircle,
            color: "text-emerald-500",
          },
          {
            label: "Pending",
            val: stats.pending,
            icon: Clock,
            color: "text-amber-500",
          },
          {
            label: "Failed",
            val: stats.failed,
            icon: XCircle,
            color: "text-rose-500",
          },
          {
            label: "Total Amount",
            val: `₹${stats.totalAmount.toFixed(2)}`,
            icon: CreditCard,
            color: "text-purple-500",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  {stat.label}
                </h3>
                <p
                  className={`text-xl font-black mt-1 ${stat.color.includes("text") ? stat.color : "text-gray-900 dark:text-white"}`}
                >
                  {stat.val}
                </p>
              </div>
              <stat.icon className={`w-8 h-8 opacity-20 ${stat.color}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 mb-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-black text-gray-400 uppercase mb-2">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full border-none bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-gray-100 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-black text-gray-400 uppercase mb-2">
              Status
            </label>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 w-full border-none bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-gray-100 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 appearance-none"
              >
                <option value="">All Status</option>
                <option value="COMPLETED">Completed</option>
                <option value="PENDING">Pending</option>
                <option value="FAILED">Failed</option>
              </select>
            </div>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("");
              }}
              className="w-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-4 py-2.5 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50/50 dark:bg-gray-900/30 border-b border-gray-100 dark:border-gray-700">
                <th className="text-left py-4 px-4 text-gray-400 font-black uppercase text-[10px] tracking-widest">
                  ID
                </th>
                <th className="text-left py-4 px-4 text-gray-400 font-black uppercase text-[10px] tracking-widest">
                  User
                </th>
                <th className="text-left py-4 px-4 text-gray-400 font-black uppercase text-[10px] tracking-widest">
                  Amount
                </th>
                <th className="text-left py-4 px-4 text-gray-400 font-black uppercase text-[10px] tracking-widest">
                  Status
                </th>
                <th className="text-left py-4 px-4 text-gray-400 font-black uppercase text-[10px] tracking-widest">
                  Date
                </th>
                <th className="text-left py-4 px-4 text-gray-400 font-black uppercase text-[10px] tracking-widest">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-12 text-center text-gray-400 font-medium"
                  >
                    No payments found
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="hover:bg-gray-50/50 dark:hover:bg-gray-900/20 transition-colors"
                  >
                    <td className="py-4 px-4 font-bold text-gray-500">
                      #{payment.id}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
                          <User className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <span className="text-gray-700 dark:text-gray-300 font-semibold">
                          User {payment.user_id}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-gray-900 dark:text-white font-black">
                        ₹{parseFloat(payment.amount).toLocaleString()}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase flex items-center gap-1.5 w-fit ${statusColors[payment.status] || "bg-gray-100 text-gray-600"}`}
                      >
                        {getStatusIcon(payment.status)}
                        {payment.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-gray-500">
                      {new Date(payment.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex gap-2">
                        {payment.status !== "COMPLETED" && (
                          <button
                            onClick={() =>
                              handleUpdateStatus(payment.id, "COMPLETED")
                            }
                            className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                            title="Mark Completed"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() =>
                            window.open(payment.invoice_link, "_blank")
                          }
                          className="p-2 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors disabled:opacity-30"
                          disabled={!payment.invoice_link}
                          title="Download Invoice"
                        >
                          <Download className="w-4 h-4" />
                        </button>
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
}
