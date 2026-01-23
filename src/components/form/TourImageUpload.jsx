import { useState } from "react";
import { Upload, Loader2 } from "lucide-react";

const TourImageUpload = ({
  onUploadComplete,
  label = "Upload Image",
  multiple = false,
  accept = "image/*",
}) => {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setUploading(true);

    try {
      // 🔁 Replace this mock upload with real API call
      for (const file of files) {
        const fakeUpload = await simulateUpload(file);
        onUploadComplete(fakeUpload);
      }
    } catch (error) {
      console.error("Image upload failed", error);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <label className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600 transition">
      {uploading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Upload className="w-4 h-4" />
      )}
      <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
        {uploading ? "Uploading..." : label}
      </span>

      <input
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleFileChange}
        className="hidden"
      />
    </label>
  );
};

export default TourImageUpload;

/* ----------------------------------
   MOCK UPLOAD (replace with real API)
----------------------------------- */
const simulateUpload = (file) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const url = URL.createObjectURL(file);
      resolve(url);
    }, 800);
  });
};
