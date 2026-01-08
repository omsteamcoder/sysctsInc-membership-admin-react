import React, { useState, useEffect } from 'react';
import { profilesApi } from "../lib/api-client";
import ProfileCard from "../components/profiles/ProfileCard";

const ProfileList = () => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    withMembership: 0,
    withCrypto: 0
  });

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    try {
      setLoading(true);
      const data = await profilesApi.getAllWithProfiles();
      setProfiles(data);
      
      // Calculate stats
      const withMembership = data.filter(p => p.profile.membership_type).length;
      const withCrypto = data.filter(p => 
        p.profile.crypto_wallet || p.profile.crypto_exchange
      ).length;
      
      setStats({
        total: data.length,
        withMembership,
        withCrypto
      });
    } catch (error) {
      console.error('Failed to fetch profiles:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
    </div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Profile Management</h1>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-sm font-medium text-gray-500">Total Profiles</h3>
            <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-sm font-medium text-gray-500">Active Memberships</h3>
            <p className="text-2xl font-bold text-blue-600">{stats.withMembership}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-sm font-medium text-gray-500">Crypto Users</h3>
            <p className="text-2xl font-bold text-green-600">{stats.withCrypto}</p>
          </div>
        </div>
      </div>

      {/* Profiles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {profiles.map(profile => (
          <ProfileCard
            key={profile.user_id}
            profile={profile}
            onUpdate={fetchProfiles}
          />
        ))}
      </div>
    </div>
  );
};

export default ProfileList;