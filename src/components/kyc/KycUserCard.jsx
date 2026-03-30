import React, { useState } from "react";
import { toast } from "react-hot-toast";
import { profilesApi } from "../../lib/api-client";

const KycUserCard = ({ user, onRefresh }) => {
  const [loading, setLoading] = useState(false);

  // ✅ Approve KYC
  const handleApprove = async () => {
    try {
      setLoading(true);

      await profilesApi.approveKyc(user.id); // ✅ FIXED (PATCH only)

      toast.success("KYC Approved ✅");
      onRefresh && onRefresh();
    } catch (err) {
      console.error(err);
      toast.error(err?.message || "Failed to approve KYC");
    } finally {
      setLoading(false);
    }
  };

  // ❌ Reject KYC (with reason)
  const handleReject = async () => {
    try {
      const reason = prompt("Enter rejection reason:");
      if (!reason) {
        toast.error("Rejection reason is required");
        return;
      }

      setLoading(true);

      await profilesApi.rejectKyc(user.id, reason); // ✅ FIXED

      toast.success("KYC Rejected ❌");
      onRefresh && onRefresh();
    } catch (err) {
      console.error(err);
      toast.error(err?.message || "Failed to reject KYC");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="p-5 rounded-2xl border shadow-sm hover:shadow-md transition
      bg-white dark:bg-gray-900
      border-gray-200 dark:border-gray-800"
    >
      {/* Header */}
      <div className="mb-2">
        <h2 className="font-bold text-lg text-gray-900 dark:text-white">
          {user.name}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {user.email}
        </p>
      </div>

      {/* Info */}
      <div className="mt-3 space-y-1 text-sm text-gray-700 dark:text-gray-300">
        <p><b>PAN:</b> {user.pan_number || "N/A"}</p>
        <p><b>Aadhaar:</b> {user.aadhaar_number || "N/A"}</p>
        <p><b>Mobile:</b> {user.mobile || "N/A"}</p>

        <div className="pt-2 border-t border-gray-200 dark:border-gray-700 mt-2"></div>

        <p><b>Account Number:</b> {user.account_number || "N/A"}</p>
        <p><b>Account Holder:</b> {user.account_holder_name || "N/A"}</p>
        <p><b>Bank Name:</b> {user.bank_name || "N/A"}</p>
        <p><b>Branch:</b> {user.branch || "N/A"}</p>
        <p><b>IFSC:</b> {user.ifsc_code || "N/A"}</p>

        <div className="pt-2 border-t border-gray-200 dark:border-gray-700 mt-2"></div>

        <p><b>UPI ID:</b> {user.upi_id || "N/A"}</p>
        <p><b>Swift Code:</b> {user.swift_code || "N/A"}</p>
      </div>

      {/* Status */}
      <div className="mt-4">
        <span
          className="text-xs font-bold px-2 py-1 rounded
          bg-yellow-100 text-yellow-700
          dark:bg-yellow-900/30 dark:text-yellow-400"
        >
          KYC Pending
        </span>
      </div>

      {/* Actions */}
      <div className="mt-4 flex gap-2">
        <button
          onClick={handleApprove}
          disabled={loading}
          className="flex-1 px-3 py-2 rounded text-sm font-semibold
            bg-green-600 hover:bg-green-700 text-white
            disabled:opacity-50"
        >
          {loading ? "Processing..." : "Approve"}
        </button>

        <button
          onClick={handleReject}
          disabled={loading}
          className="flex-1 px-3 py-2 rounded text-sm font-semibold
            bg-red-600 hover:bg-red-700 text-white
            disabled:opacity-50"
        >
          {loading ? "Processing..." : "Reject"}
        </button>
      </div>

      {/* View Details */}
      <button
        className="mt-3 w-full px-3 py-2 rounded text-sm font-semibold
          bg-indigo-600 hover:bg-indigo-700 text-white
          dark:bg-indigo-500 dark:hover:bg-indigo-600"
      >
        View Details
      </button>
    </div>
  );
};

export default KycUserCard;