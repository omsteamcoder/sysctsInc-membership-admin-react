import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { profileApi, membershipApi } from "../../lib/api-client";
import { toast } from "react-hot-toast";

export default function UserDetailsPage() {
  const { id } = useParams();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);

      const res = await profileApi.getById(id);
      const userData = res?.data || res;

      console.log("USER DATA:", userData);

      setUser(userData);
    } catch (err) {
      console.log("LOAD ERROR:", err);
      toast.error("Failed to load user");
    } finally {
      setLoading(false);
    }
  };

  // ------------------ ACTIONS ------------------

  const activateMembership = async () => {
    try {
      setLoading(true);

      const payload = {
        userId: Number(user.id), // ✅ FIX
        planType: "membership",
        planId: 1,
      };

      console.log("ACTIVATE MEMBERSHIP:", payload);

      const res = await membershipApi.assignPlan(payload);

      console.log("RESPONSE:", res);

      toast.success("Membership activated");
      await loadData();
    } catch (err) {
      console.log("ERROR:", err);

      toast.error(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to activate membership"
      );
    } finally {
      setLoading(false);
    }
  };

  const activateRba = async () => {
    try {
      setLoading(true);

      const payload = {
        userId: Number(user.id), // ✅ FIX
        planType: "rba",
        planId: 2,
      };

      console.log("ACTIVATE RBA:", payload);

      const res = await membershipApi.assignPlan(payload);

      console.log("RESPONSE:", res);

      toast.success("RBA activated");
      await loadData();
    } catch (err) {
      console.log("ERROR:", err);

      toast.error(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to activate RBA"
      );
    } finally {
      setLoading(false);
    }
  };

  const extendMembership = async () => {
    const months = prompt("Enter months to extend:");

    if (!months || isNaN(months)) return;

    try {
      setLoading(true);

      const payload = {
        userId: Number(user.id), // ✅ FIX
        months: Number(months),
      };

      console.log("EXTEND MEMBERSHIP:", payload);

      const res = await membershipApi.extendMembership(payload);

      console.log("RESPONSE:", res);

      toast.success("Membership extended");
      await loadData();
    } catch (err) {
      console.log("ERROR:", err);

      toast.error(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to extend membership"
      );
    } finally {
      setLoading(false);
    }
  };

  // ------------------ HELPERS ------------------

  const isMembershipActive = () => user?.is_membership_active === true;
  const isRbaActive = () => user?.is_rba_active === true;

  // ------------------ UI ------------------

  if (loading && !user)
    return <div className="p-6 text-gray-300">Loading...</div>;

  if (!user)
    return <div className="p-6 text-gray-300">User not found</div>;

  return (
    <div className="p-6 space-y-6 bg-gray-950 min-h-screen text-gray-100">

      <button
        onClick={() => window.history.back()}
        className="text-sm text-indigo-400 hover:underline"
      >
        ← Back to Users
      </button>

      <h1 className="text-2xl font-bold">User Details</h1>

      {/* PROFILE */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl shadow p-5 space-y-2">
        <h2 className="font-semibold text-lg">Profile</h2>

        <p><b>Name:</b> {user.name}</p>
        <p><b>Email:</b> {user.email}</p>
        <p><b>Role:</b> {user.role_name}</p>

        <p>
          <b>Status:</b>{" "}
          <span className={user.can_login ? "text-green-400" : "text-red-400"}>
            {user.can_login ? "Active" : "Locked"}
          </span>
        </p>
      </div>

      {/* MEMBERSHIP */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl shadow p-5 space-y-3">
        <h2 className="font-semibold text-lg">Membership</h2>

        <p>
          <b>Status:</b>{" "}
          <span className={isMembershipActive() ? "text-green-400" : "text-red-400"}>
            {isMembershipActive() ? "Active" : "Inactive"}
          </span>
        </p>

        {user?.plan_validity && (
          <p>
            <b>Valid Till:</b>{" "}
            {new Date(user.plan_validity).toLocaleDateString()}
          </p>
        )}

        <div className="flex gap-3">
          <button
            onClick={activateMembership}
            disabled={loading || isMembershipActive()}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded disabled:opacity-50"
          >
            Activate
          </button>

          <button
            onClick={extendMembership}
            disabled={loading}
            className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded disabled:opacity-50"
          >
            Extend
          </button>
        </div>
      </div>

      {/* RBA */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl shadow p-5 space-y-3">
        <h2 className="font-semibold text-lg">RBA</h2>

        <p>
          <b>Status:</b>{" "}
          <span className={isRbaActive() ? "text-green-400" : "text-red-400"}>
            {isRbaActive() ? "Active" : "Inactive"}
          </span>
        </p>

        <p>
          <b>Referral Code:</b>{" "}
          <span className="font-mono text-indigo-400">
            {user.referral_code || "N/A"}
          </span>
        </p>

        <button
          onClick={activateRba}
          disabled={loading || !isMembershipActive() || isRbaActive()}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded disabled:opacity-50"
        >
          Activate RBA
        </button>

        {!isMembershipActive() && (
          <p className="text-sm text-red-400">
            Membership must be active to enable RBA
          </p>
        )}
      </div>
    </div>
  );
}