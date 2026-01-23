import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ticketsApi, usersApi } from "../../lib/api-client";
import {
  Save,
  ArrowLeft,
  Loader2,
  AlertCircle,
  MessageSquare,
  User,
  Tag,
  AlertTriangle,
  FileText,
} from "lucide-react";

export default function TicketForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [formData, setFormData] = useState({
    user_id: "",
    subject: "",
    description: "",
    category: "TECHNICAL",
    status: "OPEN",
    priority: "NORMAL",
    assigned_admin: "",
  });

  useEffect(() => {
    fetchUsersAndAdmins();
    if (id) {
      fetchTicket();
    }
  }, [id]);

  const fetchUsersAndAdmins = async () => {
    try {
      setLoadingData(true);
      const allUsers = await usersApi.getAll();
      setUsers(allUsers);
      
      // Filter admins (assuming admins have role_name 'admin')
      const adminUsers = allUsers.filter(user => user.role_name === 'admin');
      setAdmins(adminUsers);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoadingData(false);
    }
  };

  const fetchTicket = async () => {
    try {
      setLoading(true);
      const data = await ticketsApi.getById(id);
      setFormData({
        user_id: data.user_id?.toString() || "",
        subject: data.subject || "",
        description: data.description || "",
        category: data.category || "TECHNICAL",
        status: data.status || "OPEN",
        priority: data.priority || "NORMAL",
        assigned_admin: data.assigned_admin?.toString() || "",
      });
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to load ticket";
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
        user_id: formData.user_id ? parseInt(formData.user_id) : null,
        assigned_admin: formData.assigned_admin ? parseInt(formData.assigned_admin) : null,
      };

      if (id) {
        await ticketsApi.update(id, payload);
        alert("Ticket updated successfully!");
      } else {
        await ticketsApi.create(payload);
        alert("Ticket created successfully!");
      }
      
      navigate("/manage-tickets");
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to save ticket";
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

  if (loading && id) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-300">Loading ticket...</span>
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
          onClick={() => navigate("/manage-tickets")}
          className="p-2 rounded-lg border border-gray-700 hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-300" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-100">
            {id ? "Edit Ticket" : "Create New Ticket"}
          </h1>
          <p className="text-gray-400">
            {id ? "Update ticket details" : "Create a new support ticket"}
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
              User (Optional)
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <select
                name="user_id"
                value={formData.user_id}
                onChange={handleChange}
                className="pl-10 w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="">Select User (Optional)</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.email}) - ID: {user.id}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Subject */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Subject *
            </label>
            <div className="relative">
              <MessageSquare className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                className="pl-10 w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Enter ticket subject"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Description *
            </label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={4}
                className="pl-10 w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Describe the issue in detail..."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Category *
              </label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="pl-10 w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                >
                  <option value="TECHNICAL">Technical</option>
                  <option value="BILLING">Billing</option>
                  <option value="ACCOUNT">Account</option>
                  <option value="GENERAL">General</option>
                  <option value="FEEDBACK">Feedback</option>
                  <option value="BUG">Bug Report</option>
                  <option value="FEATURE">Feature Request</option>
                </select>
              </div>
            </div>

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
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Priority *
              </label>
              <div className="relative">
                <AlertTriangle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  required
                  className="pl-10 w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                >
                  <option value="LOW">Low</option>
                  <option value="NORMAL">Normal</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>
            </div>
          </div>

          {/* Assigned Admin */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Assign to Admin (Optional)
            </label>
            <select
              name="assigned_admin"
              value={formData.assigned_admin}
              onChange={handleChange}
              className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            >
              <option value="">Not Assigned</option>
              {admins.map(admin => (
                <option key={admin.id} value={admin.id}>
                  {admin.name} ({admin.email})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex gap-3 mt-8 pt-6 border-t border-gray-700">
          <button
            type="button"
            onClick={() => navigate("/manage-tickets")}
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
            {id ? "Update Ticket" : "Create Ticket"}
          </button>
        </div>
      </form>
    </div>
  );
}