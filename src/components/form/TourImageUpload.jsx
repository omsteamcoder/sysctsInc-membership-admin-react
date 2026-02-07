import { useState } from "react";
import { Upload, Loader2 } from "lucide-react";

const TourImageUpload = ({
  onFilesSelected,
  label = "Upload Image",
  multiple = false,
  accept = "image/*",
}) => {
  const [selecting, setSelecting] = useState(false);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setSelecting(true);

    try {
      // ✅ Return File objects (NOT URLs)
      onFilesSelected?.(files);
    } catch (error) {
      console.error("File selection failed", error);
    } finally {
      setSelecting(false);
      e.target.value = "";
    }
  };

  return (
    <label
      className="inline-flex items-center gap-2 px-5 py-2.5
      bg-indigo-50 hover:bg-indigo-100
      dark:bg-indigo-900/20 dark:hover:bg-indigo-900/30
      text-indigo-700 dark:text-indigo-300
      rounded-xl cursor-pointer transition-all
      border border-indigo-100 dark:border-indigo-800
      font-bold text-sm shadow-sm group"
    >
      {selecting ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Upload className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
      )}
      <span>{selecting ? "Selecting..." : label}</span>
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
