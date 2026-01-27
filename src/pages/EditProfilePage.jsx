import { useParams, useNavigate } from "react-router-dom";
import ProfileForm from "../components/profiles/ProfileForm";

const EditProfilePage = () => {
  const { userId } = useParams();
  const navigate = useNavigate();

  console.log("EDIT userId:", userId); // ✅ will log correctly

  return (
    <ProfileForm
      userId={userId}
      onSubmit={() => {}}
      onCancel={() => navigate(-1)}
    />
  );
};

export default EditProfilePage;
