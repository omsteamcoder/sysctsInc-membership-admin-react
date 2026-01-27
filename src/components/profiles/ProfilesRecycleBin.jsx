import React, { useEffect, useState } from "react";
import { profilesApi } from "../../lib/api-client";
import { Trash2, RotateCcw } from "lucide-react";

export default function DeletedProfilesRecycleBin() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await profilesApi.getDeleted();
      setProfiles(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const restore = async (id) => {
    if (!confirm("Restore this profile?")) return;
    await profilesApi.restore(id);
    load();
  };

  const hardDelete = async (id) => {
    if (!confirm("⚠️ Permanently delete this profile?")) return;
    await profilesApi.hardDelete(id);
    load();
  };

  if (loading) {
    return <p className="text-sm text-gray-500">Loading deleted profiles…</p>;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">♻️ Deleted Profiles</h2>

      {profiles.length === 0 && (
        <p className="text-sm text-gray-500">No deleted profiles</p>
      )}

      <div className="bg-white rounded-xl border divide-y">
        {profiles.map((p) => (
          <div
            key={p.id}
            className="flex items-center justify-between p-4"
          >
            <div>
              <p className="font-semibold">{p.user_name}</p>
              <p className="text-sm text-gray-500">{p.user_email}</p>
              <p className="text-xs text-rose-500">
                Deleted at {new Date(p.deleted_at).toLocaleString()}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => restore(p.id)}
                className="px-3 py-1 text-sm bg-emerald-600 text-white rounded-lg flex items-center gap-1"
              >
                <RotateCcw size={14} /> Restore
              </button>

              <button
                onClick={() => hardDelete(p.id)}
                className="px-3 py-1 text-sm bg-rose-600 text-white rounded-lg flex items-center gap-1"
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
