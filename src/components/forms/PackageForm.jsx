import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { plansApi } from "../../lib/api-client";
import {
  Save,
  ArrowLeft,
  Loader2,
  AlertCircle,
  DollarSign,
  Calendar,
  Package,
} from "lucide-react";

export default function PackageForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    type: "BASIC",
    price: "",
    validity_months: "1",
    is_active: true,
  });

  useEffect(() => {
    if (id) {
      fetchPackage();
    }
  }, [id]);

  const fetchPackage = async () => {
    try {
      setLoading(true);
      const data = await plansApi.getById(id);
      setFormData({
        name: data.name,
        type: data.type,
        price: data.price.toString(),
        validity_months: data.validity_months.toString(),
        is_active: data.is_active,
      });
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to load package";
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
        price: parseFloat(formData.price),
        validity_months: parseInt(formData.validity_months),
      };

      if (id) {
        await plansApi.update(id, payload);
        alert("Package updated successfully!");
      } else {
        await plansApi.create(payload);
        alert("Package created successfully!");
      }
      
      navigate("/manage-packages");
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to save package";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  if (loading && id) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-300">Loading package...</span>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate("/manage-packages")}
          className="p-2 rounded-lg border border-gray-700 hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-300" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-100">
            {id ? "Edit Package" : "Create New Package"}
          </h1>
          <p className="text-gray-400">
            {id ? "Update package details" : "Add a new membership package"}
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
          {/* Package Name */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Package Name *
            </label>
            <div className="relative">
              <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="pl-10 w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Enter package name"
              />
            </div>
          </div>

          {/* Package Type */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Package Type *
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
              className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            >
              <option value="BASIC">Basic</option>
              <option value="STANDARD">Standard</option>
              <option value="PREMIUM">Premium</option>
              <option value="ENTERPRISE">Enterprise</option>
              <option value="CUSTOM">Custom</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Price (₹) *
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="pl-10 w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Validity */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Validity (Months) *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="number"
                  name="validity_months"
                  value={formData.validity_months}
                  onChange={handleChange}
                  required
                  min="1"
                  max="36"
                  className="pl-10 w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="1"
                />
              </div>
            </div>
          </div>

          {/* Active Status */}
          <div className="flex items-center">
            <input
              type="checkbox"
              name="is_active"
              id="is_active"
              checked={formData.is_active}
              onChange={handleChange}
              className="h-4 w-4 rounded border-gray-700 bg-gray-800 text-green-500 focus:ring-green-500 focus:ring-offset-gray-900"
            />
            <label htmlFor="is_active" className="ml-2 text-sm text-gray-300">
              Active Package (users can purchase)
            </label>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex gap-3 mt-8 pt-6 border-t border-gray-700">
          <button
            type="button"
            onClick={() => navigate("/manage-packages")}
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
            {id ? "Update Package" : "Create Package"}
          </button>
        </div>
      </form>
    </div>
  );
}