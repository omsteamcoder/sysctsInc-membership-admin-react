import React from "react";
import { useNavigate,useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import ProfileForm from "../components/profiles/ProfileForm";

const AddProfilePage = () => {
  const { userId} = useParams();
  console.log("EDIT userId:", userId); // ✅ will log correctly
  
  const navigate = useNavigate();

  return (
    <div className="w-full mx-auto px-4 py-12">
     

        <ProfileForm userId={userId} onSubmit={() => {}} onCancel={() => navigate(-1)} />
    </div>
  );
};

export default AddProfilePage;
