import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import ProfileForm from "../components/profiles/ProfileForm";

const AddProfilePage = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full mx-auto px-4 py-12">
      <div className="flex items-center gap-5 mb-10">
        <button
          onClick={() => navigate(-1)}
          className="p-3 bg-white border border-gray-200 rounded-2xl hover:border-indigo-500 shadow-sm"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">
            New Profile
          </h1>
          <p className="text-gray-500 text-sm">
            Create a  profile
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 md:p-12 border border-gray-100 dark:border-gray-800 shadow-sm">
        <ProfileForm onSubmit={() => {}} onCancel={() => navigate(-1)} />
      </div>
    </div>
  );
};

export default AddProfilePage;
