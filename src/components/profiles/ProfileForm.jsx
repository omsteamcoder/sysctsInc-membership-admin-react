import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  MapPin,
  Globe,
  CreditCard,
  Wallet,
  Calendar,
  ArrowLeft,
  Hash,
  Save,
  X,
  Building2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { profilesApi } from "../../lib/api-client";

const ProfileForm = ({ userId, onSubmit, onCancel }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  if (!userId) {
    // ADD MODE → just initialize empty form
    setFormData({
      name: "",
      email: "",
      mobile: "",
      pan_number: "",
      whatsapp_number: "",
      legacy_user_flag: false,
      address: "",
      city: "",
      state: "",
      country: "India",
      pincode: "",
      membership_type: "",
      plan_id: "",
      plan_validity: "",
      crypto_wallet: "",
      crypto_exchange: "",
      profile_picture: "",
      gender: "",
      dob: "",
      marital_status: "",
      nationality: "",
      wallet_locked: false,
      exchange_locked: false,
    });
    setLoading(false);
    return;
  }

  // EDIT MODE
  const fetchProfile = async () => {
    try {
      const data = await profilesApi.getById(userId);
              setFormData({
          // User fields
          name: data?.name || "",
          email: data?.email || "",
          mobile: data?.mobile || "",
          pan_number: data?.pan_number || "",
          whatsapp_number: data?.whatsapp_number || "",
          legacy_user_flag: data?.legacy_user_flag || false,

          // Profile fields
          address: data?.address || "",
          city: data?.city || "",
          state: data?.state || "",
          country: data?.country,
          pincode: data?.pincode || "",
          membership_type: data?.membership_type || "",
          plan_id: data?.plan_id || "",
          plan_validity: data?.plan_validity
            ? new Date(data.plan_validity).toISOString().split("T")[0]
            : "",
          crypto_wallet: data?.crypto_wallet || "",
          crypto_exchange: data?.crypto_exchange || "",
          profile_picture: data?.profile_picture || "",
          gender: data?.gender || "",
          dob: data?.dob || "",
          marital_status: data?.marital_status || "",
          nationality: data?.nationality || "",
          wallet_locked: data?.wallet_locked || false,
          exchange_locked: data?.exchange_locked || false,
        });
    } catch (err) {
      console.error("Failed to fetch profile:", err);
    } finally {
      setLoading(false);
    }
  };

  fetchProfile();
}, [userId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (loading || !formData) {
    return (
      <div className="flex items-center justify-center h-60">
        <p className="text-gray-500">Loading profile...</p>
      </div>
    );
  }

  const inputClasses =
    "w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-4 py-3 text-sm font-bold text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-gray-400";
  const labelClasses =
    "text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1.5 block ml-1";

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300"
    >
      <div className="flex items-center gap-4 mb-8">
              <button onClick={() => navigate("/manage-profiles")} className="p-2.5 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-2xl font-black">{userId && userId !== "new" ? "Edit User" : "Add User"}</h1>
            </div>
      
      {/* Section: Geographic Identity */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <MapPin size={16} className="text-indigo-500" />
          <h4 className="text-xs font-black uppercase tracking-tighter text-gray-900 dark:text-white">
            Location Details
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className={labelClasses}>Street Address</label>
            <div className="relative">
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                className={`${inputClasses} min-h-[80px] pt-4`}
                placeholder="Enter full physical address..."
              />
            </div>
          </div>

          <div>
            <label className={labelClasses}>City</label>
            <input
              name="city"
              value={formData.city}
              onChange={handleChange}
              className={inputClasses}
              placeholder=""
            />
          </div>

          <div>
            <label className={labelClasses}>State / Province</label>
            <input
              name="state"
              value={formData.state}
              onChange={handleChange}
              className={inputClasses}
              placeholder=""
            />
          </div>

          <div>
            <label className={labelClasses}>Country</label>
            <div className="relative">
              <Globe
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300"
                size={18}
              />
              <input
                name="country"
                value={formData.country}
                onChange={handleChange}
                className={inputClasses}
                placeholder=""
              />
            </div>
          </div>

          <div>
            <label className={labelClasses}>PIN Code</label>
            <input
              name="pincode"
              value={formData.pincode}
              onChange={handleChange}
              className={inputClasses}
              placeholder=""
            />
          </div>
        </div>
      </section>

      {/* Section: Subscription Tier */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <CreditCard size={16} className="text-amber-500" />
          <h4 className="text-xs font-black uppercase tracking-tighter text-gray-900 dark:text-white">
            Plan & Membership
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelClasses}>Tier</label>
            <select
              name="membership_type"
              value={formData.membership_type}
              onChange={handleChange}
              className={`${inputClasses} appearance-none cursor-pointer`}
            >
              <option value="">Standard</option>
              <option value="basic">Basic</option>
              <option value="premium">Premium</option>
              <option value="enterprise">Enterprise</option>
              <option value="custom">Custom</option>
            </select>
          </div>

          <div>
            <label className={labelClasses}>Package ID</label>
            <div className="relative">
              <Hash
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300"
                size={16}
              />
              <input
                type="number"
                name="package_id"
                value={formData.package_id}
                onChange={handleChange}
                className={inputClasses}
                placeholder="1001"
              />
            </div>
          </div>

          <div>
            <label className={labelClasses}>Renewal Date</label>
            <div className="relative">
              <Calendar
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300"
                size={16}
              />
              <input
                type="date"
                name="package_validity"
                value={formData.package_validity}
                onChange={handleChange}
                className={inputClasses}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section: Financial Profiles */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Wallet size={16} className="text-emerald-500" />
          <h4 className="text-xs font-black uppercase tracking-tighter text-gray-900 dark:text-white">
            Crypto Configuration
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClasses}>Wallet Address</label>
            <input
              name="crypto_wallet"
              value={formData.crypto_wallet}
              onChange={handleChange}
              className={`${inputClasses} font-mono text-[11px]`}
              placeholder="0x..."
            />
          </div>

          <div>
            <label className={labelClasses}>Preferred Exchange</label>
            <div className="relative">
              <Building2
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300"
                size={16}
              />
              <input
                name="crypto_exchange"
                value={formData.crypto_exchange}
                onChange={handleChange}
                className={inputClasses}
                placeholder="Binance / Coinbase"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Actions */}
      <div className="flex gap-3 pt-6 border-t border-gray-100 dark:border-gray-800">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-4 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-all font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2"
        >
          <X size={16} /> Discard
        </button>
        <button
          type="submit"
          className="flex-[2] py-4 rounded-2xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200 dark:shadow-none transition-all font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95"
        >
          <Save size={16} /> Sync Identity
        </button>
      </div>
    </form>
  );
};

ProfileForm.propTypes = {
  profile: PropTypes.shape({
    user: PropTypes.shape({
      name: PropTypes.string,
      email: PropTypes.string,
      mobile: PropTypes.string,
      pan_number: PropTypes.string,
      whatsapp_number: PropTypes.string,
      legacy_user_flag: PropTypes.bool,
    }),
    profile: PropTypes.shape({
      address: PropTypes.string,
      city: PropTypes.string,
      state: PropTypes.string,
      country: PropTypes.string,
      pincode: PropTypes.string,
      membership_type: PropTypes.string,
      plan_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      plan_validity: PropTypes.string,
      crypto_wallet: PropTypes.string,
      crypto_exchange: PropTypes.string,
      profile_picture: PropTypes.string,
      gender: PropTypes.string,
      dob: PropTypes.string,
      marital_status: PropTypes.string,
      nationality: PropTypes.string,
      wallet_locked: PropTypes.bool,
      exchange_locked: PropTypes.bool,
    }),
  }),
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default ProfileForm;
