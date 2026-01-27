import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { profilesApi } from '../../lib/api-client';
import { 
  Mail, MapPin, Wallet, Crown, Edit3, Trash2, 
  ShieldCheck, Phone, Building2, Globe 
} from "lucide-react";
import { toast } from "react-hot-toast";

const ProfileCard = ({ profile, user, onUpdate, viewMode = 'grid' }) => {
  const navigate = useNavigate();

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this user identity and profile?')) {
      try {
        console.log(user);
        
        await profilesApi.softDelete(user.user_id);
        toast.success("Identity purged successfully");
        onUpdate();
      } catch (error) {
        toast.error("Failed to delete profile");
      }
    }
  };

const handleEdit = () => {
  if (!profile) {
    toast.error("Profile not found. Please create a profile first.");
    return;
  }

  navigate(`/edit-profile/${user.user_id}`);
};
  // Helper for membership colors
  const getTierColor = (tier) => {
    const colors = {
      premium: "text-amber-500 bg-amber-50 dark:bg-amber-900/20",
      enterprise: "text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20",
      basic: "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20",
    };
    return colors[tier?.toLowerCase()] || "text-gray-500 bg-gray-50 dark:bg-gray-800";
  };

  if (viewMode === 'list') {
    return (
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-4 flex items-center gap-6 hover:shadow-lg transition-all group">
        <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 shrink-0">
          <ShieldCheck size={24} />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-black text-gray-900 dark:text-white truncate">{user.name}</h4>
            {user.legacy_user && (
              <span className="text-[8px] font-black bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded uppercase">Legacy</span>
            )}
          </div>
          <div className="flex items-center gap-4 mt-1">
            <span className="text-xs text-gray-500 flex items-center gap-1"><Mail size={12}/> {user.email}</span>
            <span className="text-xs text-gray-500 flex items-center gap-1"><Phone size={12}/> {user.mobile || 'N/A'}</span>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-8 px-6 border-x border-gray-50 dark:border-gray-800">
          <DetailItem label="Tier" value={profile?.membership_type || 'Standard'} isBadge tier={profile?.membership_type} />
          <DetailItem label="Location" value={profile?.city ? `${profile.city}, ${profile.country}` : 'Not Set'} />
          <DetailItem label="Wallet" value={profile?.crypto_wallet ? `${profile.crypto_wallet.substring(0,6)}...` : 'None'} />
        </div>

        <div className="flex items-center gap-2">
          <button onClick={handleEdit} className="p-3 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-xl transition-all"><Edit3 size={18} /></button>
          <button onClick={handleDelete} className="p-3 text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"><Trash2 size={18} /></button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-[2.5rem] p-8 hover:shadow-2xl hover:shadow-indigo-100 dark:hover:shadow-none transition-all relative overflow-hidden group">
      {/* Header Info */}
      <div className="flex justify-between items-start mb-6">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
          <ShieldCheck size={28} />
        </div>
        <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${getTierColor(profile?.membership_type)}`}>
          {profile?.membership_type || 'Standard'}
        </div>
      </div>

      <div className="space-y-1 mb-6">
        <h3 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
          {user.name}
          {user.legacy_user && <Crown size={16} className="text-amber-500" />}
        </h3>
        <p className="text-sm font-medium text-gray-400 flex items-center gap-1.5">
          <Mail size={14} className="text-indigo-400" /> {user.email}
        </p>
      </div>

      {/* Grid Details */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        <Stat icon={<MapPin color="text-rose-500" />} label="Location" value={profile?.city || 'Unset'} />
        <Stat icon={<Building2 color="text-blue-500" />} label="Exchange" value={profile?.crypto_exchange || 'None'} />
        <Stat icon={<Wallet color="text-emerald-500" />} label="Wallet" value={profile?.crypto_wallet ? 'Linked' : 'Missing'} />
        <Stat icon={<Globe color="text-purple-500" />} label="Country" value={profile?.country || 'N/A'} />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleEdit}
          className="flex-1 py-3.5 rounded-2xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-indigo-600 dark:hover:bg-indigo-50 hover:text-white transition-all font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2"
        >
          <Edit3 size={14} /> Edit Identity
        </button>
        <button
          onClick={handleDelete}
          className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-900/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-sm"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};

// Internal Sub-components for cleaner code
const Stat = ({ icon, label, value }) => (
  <div className="flex items-center gap-3">
    <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800">{icon}</div>
    <div>
      <p className="text-[9px] font-black text-gray-400 uppercase tracking-tight">{label}</p>
      <p className="text-xs font-bold text-gray-700 dark:text-gray-200 truncate max-w-[80px]">{value}</p>
    </div>
  </div>
);

const DetailItem = ({ label, value, isBadge, tier }) => {
  const getTierColor = (t) => {
    if (t?.toLowerCase() === 'premium') return "text-amber-600 bg-amber-50";
    if (t?.toLowerCase() === 'enterprise') return "text-indigo-600 bg-indigo-50";
    return "text-gray-600 bg-gray-50";
  };

  return (
    <div className="min-w-[100px]">
      <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
      {isBadge ? (
        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getTierColor(tier)}`}>
          {value}
        </span>
      ) : (
        <p className="text-xs font-bold text-gray-700 dark:text-gray-200 truncate">{value}</p>
      )}
    </div>
  );
};

ProfileCard.propTypes = {
  profile: PropTypes.object,
  user: PropTypes.object.isRequired,
  onUpdate: PropTypes.func.isRequired,
  viewMode: PropTypes.oneOf(['grid', 'list'])
};

export default ProfileCard;