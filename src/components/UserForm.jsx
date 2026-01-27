// components/admin/UserForm.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { usersApi, rolesApi } from "../lib/api-client";
import {
  Save,
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle2,
  User,
  Mail,
  Shield,
  Lock,
  Phone,
  CreditCard,
  ChevronDown,
  Hash,
  Share2,
  MessageSquare,
} from "lucide-react";

export function UserForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [roles, setRoles] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    whatsapp_number: "", // Added from DB schema
    password: "",
    role_id: 4,
    legacy_user_flag: false,
    pan_number: "",
    individual_no: "", // Added from DB schema
    referral_code: "", // Added from DB schema
  });

  useEffect(() => {
    const initForm = async () => {
      try {
        setLoading(true);
        const rolesData = await rolesApi.getAll();
        setRoles(rolesData || []);

        if (id && id !== "new") {
          const user = await usersApi.getById(parseInt(id));
          setFormData({
            name: user.name || "",
            email: user.email || "",
            mobile: user.mobile || "",
            whatsapp_number: user.whatsapp_number || "",
            password: "",
            role_id: user.role_id || 4,
            legacy_user_flag: user.legacy_user_flag || false,
            pan_number: user.pan_number || "",
            individual_no: user.individual_no || "",
            referral_code: user.referral_code || "",
          });
        }
      } catch (err) {
        setError("Failed to initialize user data.");
      } finally {
        setLoading(false);
      }
    };
    initForm();
  }, [id]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (id && id !== "new") {
        await usersApi.update(parseInt(id, 10), formData);
        setSuccess("Account updated successfully!");
      } else {
        await usersApi.create(formData);
        setSuccess("User created successfully!");
      }

      setTimeout(() => navigate("/manage-users"), 1500);
    } catch (err) {
      // 🧠 Axios-safe extraction
      const status = err?.statusCode;
      const message = err?.message;
      
      if (status === 409) {
        // Conflict (email / mobile already exists)
        setError(message || "User already exists.");
      } else if (status === 400) {
        setError(message || "Invalid input. Please check the form.");
      } else if (status === 401) {
        setError("You are not authenticated. Please log in again.");
      } else if (status === 403) {
        setError("You don’t have permission to perform this action.");
      } else {
        setError("Something went wrong while saving. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="flex flex-col justify-center items-center py-20">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-500 mb-4" />
        <p className="text-gray-400 font-medium">Fetching record...</p>
      </div>
    );

  const inputClasses =
    "w-full bg-gray-50 dark:bg-gray-800 border-none focus:ring-2 focus:ring-indigo-500/20 rounded-2xl pl-12 pr-4 py-3.5 text-gray-900 dark:text-white font-medium transition-all";
  const labelClasses =
    "block text-xs font-black text-gray-500 uppercase mb-2 ml-1";

  return (
    <div className="w-full mx-auto px-4 pb-10">
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate("/manage-users")}
          className="p-2.5 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-black">
          {id && id !== "new" ? "Edit User" : "Add User"}
        </h1>
      </div>

      {error && (
        <div className="bg-rose-50 text-rose-700 p-4 rounded-2xl mb-6 flex items-center gap-3 font-bold text-sm">
          <AlertCircle size={18} /> {error}
        </div>
      )}
      {success && (
        <div className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl mb-6 flex items-center gap-3 font-bold text-sm">
          <CheckCircle2 size={18} /> {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <section className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 sm:p-8 rounded-3xl shadow-sm">
              <div className="flex items-center gap-2 mb-6 border-b pb-4 dark:border-gray-800">
                <User className="w-5 h-5 text-indigo-500" />
                <h2 className="text-sm font-black uppercase tracking-widest text-gray-400">
                  Identity Details
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <label className={labelClasses}>Full Name</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      required
                      className={inputClasses}
                      value={formData.name}
                      onChange={(e) =>
                        handleInputChange("name", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClasses}>Email Address</label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      required
                      type="email"
                      className={inputClasses}
                      value={formData.email}
                      onChange={(e) =>
                        handleInputChange("email", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClasses}>Mobile</label>
                  <div className="relative group">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      className={inputClasses}
                      value={formData.mobile}
                      onChange={(e) =>
                        handleInputChange("mobile", e.target.value)
                      }
                      placeholder="+91..."
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClasses}>WhatsApp</label>
                  <div className="relative group">
                    <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      className={inputClasses}
                      value={formData.whatsapp_number}
                      onChange={(e) =>
                        handleInputChange("whatsapp_number", e.target.value)
                      }
                      placeholder="+91..."
                    />
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 sm:p-8 rounded-3xl shadow-sm">
              <div className="flex items-center gap-2 mb-6 border-b pb-4 dark:border-gray-800">
                <Lock className="w-5 h-5 text-amber-500" />
                <h2 className="text-sm font-black uppercase tracking-widest text-gray-400">
                  Security
                </h2>
              </div>
              <div className="relative group max-w-sm">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="password"
                  className={inputClasses}
                  value={formData.password}
                  onChange={(e) =>
                    handleInputChange("password", e.target.value)
                  }
                  placeholder="••••••••"
                />
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm">
              <div className="flex items-center gap-2 mb-6">
                <Shield className="w-5 h-5 text-purple-500" />
                <h2 className="text-sm font-black uppercase tracking-widest text-gray-400">
                  Compliance
                </h2>
              </div>

              <div className="space-y-5">
                <div>
                  <label className={labelClasses}>Role</label>
                  <div className="relative">
                    <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                      className={`${inputClasses} appearance-none cursor-pointer font-bold`}
                      value={formData.role_id}
                      onChange={(e) =>
                        handleInputChange("role_id", parseInt(e.target.value))
                      }
                    >
                      {roles.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name.toUpperCase()}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  </div>
                </div>

                <div>
                  <label className={labelClasses}>PAN Number</label>
                  <div className="relative">
                    <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      className={`${inputClasses} uppercase tracking-widest font-bold`}
                      value={formData.pan_number}
                      onChange={(e) =>
                        handleInputChange(
                          "pan_number",
                          e.target.value.toUpperCase(),
                        )
                      }
                      maxLength={10}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClasses}>Individual ID No</label>
                  <div className="relative">
                    <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      className={inputClasses}
                      value={formData.individual_no}
                      onChange={(e) =>
                        handleInputChange("individual_no", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClasses}>Referral Code</label>
                  <div className="relative">
                    <Share2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      className={inputClasses}
                      value={formData.referral_code}
                      onChange={(e) =>
                        handleInputChange("referral_code", e.target.value)
                      }
                    />
                  </div>
                </div>

                <label className="flex items-start gap-4 p-4 bg-indigo-50/30 dark:bg-indigo-900/10 border border-indigo-100 rounded-2xl cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-1 w-5 h-5 rounded-lg text-indigo-600"
                    checked={formData.legacy_user_flag}
                    onChange={(e) =>
                      handleInputChange("legacy_user_flag", e.target.checked)
                    }
                  />
                  <div className="flex flex-col">
                    <span className="text-sm font-bold">Legacy Status</span>
                    <span className="text-[10px] text-gray-500">
                      Migrated account
                    </span>
                  </div>
                </label>
              </div>
            </section>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-6 border-t dark:border-gray-800">
          <button
            type="button"
            onClick={() => navigate("/manage-users")}
            className="px-8 py-3.5 text-gray-500 font-bold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-10 py-3.5 rounded-2xl font-black shadow-lg"
          >
            {saving ? (
              <Loader2 className="animate-spin w-5 h-5" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            {id && id !== "new" ? "Update" : "Create"}
          </button>
        </div>
      </form>
    </div>
  );
}
