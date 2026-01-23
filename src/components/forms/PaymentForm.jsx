import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { paymentsApi, usersApi, plansApi } from "../../lib/api-client";
import {
  Save,
  ArrowLeft,
  Loader2,
  AlertCircle,
  DollarSign,
  CreditCard,
  User,
  Package,
  Calendar,
} from "lucide-react";

export default function PaymentForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);
  const [packages, setPackages] = useState([]);
  const [formData, setFormData] = useState({
    user_id: "",
    package_id: "",
    amount: "",
    payment_method: "ONLINE",
    status: "PENDING",
    invoice_link: "",
  });

  useEffect(() => {
    fetchUsersAndPackages();
    if (id) {
      fetchPayment();
    }
  }, [id]);

  const fetchUsersAndPackages = async () => {
    try {
      setLoadingData(true);
      const [usersData, packagesData] = await Promise.all([
        usersApi.getAll(),
        plansApi.getAll(),
      ]);
      setUsers(usersData);
      setPackages(packagesData.filter(pkg => pkg.is_active));
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoadingData(false);
    }
  };

  const fetchPayment = async () => {
    try {
      setLoading(true);
      const data = await paymentsApi.getById(id);
      setFormData({
        user_id: data.user_id?.toString() || "",
        package_id: data.package_id?.toString() || "",
        amount: data.amount?.toString() || "",
        payment_method: data.payment_method || "ONLINE",
        status: data.status || "PENDING",
        invoice_link: data.invoice_link || "",
      });
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to load payment";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError("");
      
      const payload = {
        ...formData,
        user_id: parseInt(formData.user_id),
        package_id: formData.package_id ? parseInt(formData.package_id) : null,
        amount: formData.amount ? parseFloat(formData.amount) : null,
      };

      if (id) {
        await paymentsApi.update(id, payload);
        alert("Payment updated successfully!");
      } else {
        await paymentsApi.create(payload);
        alert("Payment created successfully!");
      }
      
      navigate("/manage-payments");
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to save payment";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePackageChange = (e) => {
    const packageId = e.target.value;
    const selectedPackage = packages.find(pkg => pkg.id.toString() === packageId);
    
    setFormData(prev => ({
      ...prev,
      package_id: packageId,
      amount: selectedPackage ? selectedPackage.price.toString() : prev.amount,
    }));
  };

  if (loading && id) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-300">Loading payment...</span>
      </div>
    );
  }

  if (loadingData) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-300">Loading data...</span>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate("/manage-payments")}
          className="p-2 rounded-lg border border-gray-700 hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-300" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-100">
            {id ? "Edit Payment" : "Create New Payment"}
          </h1>
          <p className="text-gray-400">
            {id ? "Update payment details" : "Record a new payment transaction"}
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-gray-800 rounded-lg border border-gray-700 p-6">
        <div className="space-y-6">
          {/* User Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              User *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <select
                name="user_id"
                value={formData.user_id}
                onChange={handleChange}
                required
                className="pl-10 w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="">Select User</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.email}) - ID: {user.id}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Package Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Package (Optional)
            </label>
            <div className="relative">
              <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <select
                name="package_id"
                value={formData.package_id}
                onChange={handlePackageChange}
                className="pl-10 w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="">No Package</option>
                {packages.map(pkg => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.name} - ₹{pkg.price} ({pkg.validity_months} months)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Amount (₹) *
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="pl-10 w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Payment Method *
              </label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <select
                  name="payment_method"
                  value={formData.payment_method}
                  onChange={handleChange}
                  required
                  className="pl-10 w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                >
                  <option value="ONLINE">Online</option>
                  <option value="CASH">Cash</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="UPI">UPI</option>
                  <option value="CREDIT_CARD">Credit Card</option>
                  <option value="DEBIT_CARD">Debit Card</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Status *
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="PENDING">Pending</option>
                <option value="COMPLETED">Completed</option>
                <option value="FAILED">Failed</option>
                <option value="REFUNDED">Refunded</option>
              </select>
            </div>

            {/* Invoice Link */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Invoice Link (Optional)
              </label>
              <input
                type="url"
                name="invoice_link"
                value={formData.invoice_link}
                onChange={handleChange}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="https://example.com/invoice.pdf"
              />
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex gap-3 mt-8 pt-6 border-t border-gray-700">
          <button
            type="button"
            onClick={() => navigate("/manage-payments")}
            className="flex-1 bg-gray-700 text-gray-200 px-4 py-3 rounded-lg hover:bg-gray-600 transition-colors flex items-center justify-center gap-2"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            {id ? "Update Payment" : "Create Payment"}
          </button>
        </div>
      </form>
    </div>
  );
}