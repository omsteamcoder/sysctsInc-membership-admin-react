import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { profilesApi } from "../../lib/api-client";
import KycUserCard from "./KycUserCard";

const KycSubmittedList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchKycUsers = async () => {

    try {
      setLoading(true);

      // ✅ CALL NEW ENDPOINT (IMPORTANT)
      const data = await profilesApi.getKycPending();

      console.log("KYC DATA:", data); // 👈 ADD THIS


      // ✅ If API already returns correct format
      setUsers(data);

    } catch (err) {
      console.error(err);
      toast.error("Failed to load KYC requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKycUsers();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-40">
        <p className="text-gray-500">Loading KYC Requests...</p>
      </div>
    );
  }

  if (!users.length) {
    return (
      <div className="flex justify-center items-center h-40">
        <p className="text-gray-400">No KYC requests found</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">KYC Submitted Requests</h1>
        <p className="text-sm text-gray-500">
          Users waiting for KYC approval
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
{users.map((u) => (
  <KycUserCard
    key={u.id}
    user={u}
    onRefresh={fetchKycUsers}
  />
))}
       
      </div>
    </div>
  );
};

export default KycSubmittedList;