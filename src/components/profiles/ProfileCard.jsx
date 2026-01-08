import React, { useState } from 'react';
import { profilesApi } from '../../lib/api-client'; // Updated path
import ProfileForm from './ProfileForm';

const ProfileCard = ({ profile, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this profile?')) {
      try {
        await profilesApi.deleteById(profile.user_id);
        onUpdate();
      } catch (error) {
        console.error('Failed to delete profile:', error);
      }
    }
  };

  const handleUpdate = async (data) => {
    try {
      await profilesApi.updateById(profile.user_id, data);
      setIsEditing(false);
      onUpdate();
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  if (isEditing) {
    return (
      <div className="bg-white rounded-lg shadow-md p-4">
        <ProfileForm
          profile={profile}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            {profile.user_info.full_name}
          </h3>
          <p className="text-sm text-gray-600">{profile.user_info.email}</p>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={() => setIsEditing(true)}
            className="px-3 py-1 text-sm bg-blue-100 text-blue-800 hover:bg-blue-200 rounded-md"
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            className="px-3 py-1 text-sm bg-red-100 text-red-800 hover:bg-red-200 rounded-md"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {profile.profile.address && (
          <div className="text-sm text-gray-600">
            <span className="font-medium">Address:</span> {profile.profile.address}
          </div>
        )}
        
        {(profile.profile.city || profile.profile.state || profile.profile.country) && (
          <div className="text-sm text-gray-600">
            <span className="font-medium">Location:</span> 
            {[profile.profile.city, profile.profile.state, profile.profile.country]
              .filter(Boolean).join(', ')}
          </div>
        )}
        
        {profile.profile.membership_type && (
          <div className="text-sm">
            <span className="font-medium text-gray-600">Membership:</span>
            <span className="ml-2 px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded-full">
              {profile.profile.membership_type}
            </span>
          </div>
        )}
        
        {(profile.profile.crypto_wallet || profile.profile.crypto_exchange) && (
          <div className="text-sm">
            <span className="font-medium text-gray-600">Crypto:</span>
            <div className="mt-1 space-y-1">
              {profile.profile.crypto_wallet && (
                <div className="text-xs bg-green-50 text-green-800 px-2 py-1 rounded">
                  Wallet: {profile.profile.crypto_wallet}
                </div>
              )}
              {profile.profile.crypto_exchange && (
                <div className="text-xs bg-blue-50 text-blue-800 px-2 py-1 rounded">
                  Exchange: {profile.profile.crypto_exchange}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="mt-4 text-sm text-blue-600 hover:text-blue-800"
      >
        {isExpanded ? 'Show Less' : 'Show More'}
      </button>

      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
            <div>
              <span className="font-medium">Pincode:</span> {profile.profile.pincode || 'N/A'}
            </div>
            <div>
              <span className="font-medium">Package ID:</span> {profile.profile.package_id || 'N/A'}
            </div>
            <div>
              <span className="font-medium">Validity:</span> 
              {profile.profile.package_validity 
                ? new Date(profile.profile.package_validity).toLocaleDateString()
                : 'N/A'}
            </div>
            <div>
              <span className="font-medium">Updated:</span> 
              {profile.profile.updated_at 
                ? new Date(profile.profile.updated_at).toLocaleDateString()
                : 'N/A'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileCard;