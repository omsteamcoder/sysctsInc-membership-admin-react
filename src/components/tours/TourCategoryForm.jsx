import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toursApi } from "../../lib/api-client";
import { useToast } from "../../contexts/ToastContext";
import {
  ArrowLeft,
  Trash2,
  Save,
  LayoutGrid,
  Search,
  Image as ImageIcon,
  Upload,
  X,
  Eye,
  EyeOff,
} from "lucide-react";

import TextInput from "../form/TextInput";
import NumberInput from "../form/NumberInput";
import TextArea from "../form/TextArea";
import ConfirmModal from "../common/ConfirmModal";
import Checkbox from "../form/CheckBox";

const TourCategoryForm = ({ categoryId: propCategoryId, onSuccess }) => {
  const { id: paramCategoryId } = useParams();
  const categoryId = propCategoryId || parseInt(paramCategoryId, 10);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    image_url: "",
    display_order: 0,
    meta_title: "",
    meta_description: "",
    is_active: true,
  });

  useEffect(() => {
    if (categoryId) {
      loadCategory();
    }
  }, [categoryId]);

  useEffect(() => {
    if (formData.image_url) {
      setImagePreview(formData.image_url);
    }
  }, [formData.image_url]);

  const loadCategory = async () => {
    try {
      setLoading(true);
      const categories = await toursApi.getAllCategories(false);
      const category = categories.find((cat) => cat.id === categoryId);
      if (category) {
        setFormData(category);
        if (category.image_url) {
          setImagePreview(category.image_url);
        }
      } else {
        throw new Error("Category not found");
      }
    } catch (error) {
      showToast("Error loading category", "error");
      navigate("/tour-categories");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const validTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/gif",
    ];
    if (!validTypes.includes(file.type)) {
      showToast(
        "Please select a valid image file (JPEG, PNG, WebP, GIF)",
        "error",
      );
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast("Image size should be less than 5MB", "error");
      return;
    }

    setSelectedImage(file);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    handleChange("image_url", "");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!formData.name.trim()) {
      showToast("Category name is required", "error");
      return;
    }

    setLoading(true);

    try {
      const slug =
        formData.slug ||
        formData.name
          .toLowerCase()
          .replace(/ /g, "-")
          .replace(/[^\w-]/g, "");

      // Prepare form data for API
      const apiData = new FormData();

      // Add text fields
      apiData.append("name", formData.name);
      apiData.append("slug", slug);
      if (formData.description)
        apiData.append("description", formData.description);
      if (formData.display_order)
        apiData.append("display_order", formData.display_order);
      if (formData.meta_title)
        apiData.append("meta_title", formData.meta_title);
      if (formData.meta_description)
        apiData.append("meta_description", formData.meta_description);
      apiData.append("is_active", formData.is_active);

      // Add image if selected
      if (selectedImage) {
        apiData.append("image", selectedImage);
      }

      if (categoryId) {
        // Use FormData for updates with image
        await toursApi.updateCategory(categoryId, apiData);
        showToast("Category updated successfully!", "success");
      } else {
        // Use FormData for creation with image
        await toursApi.createCategory(apiData);
        showToast("Category created successfully!", "success");
      }

      if (onSuccess) {
        onSuccess();
      } else {
        navigate("/tour-categories");
      }
    } catch (error) {
      console.error("Save error:", error);
      showToast(
        error.message || "Error saving category. Please try again.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await toursApi.deleteCategory(categoryId);
      showToast("Category deleted successfully!", "success");
      navigate("/tour-categories");
    } catch (error) {
      showToast(error.message || "Error deleting category", "error");
    }
    setShowModal(false);
  };

  if (loading && categoryId && !formData.name) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 font-medium">Loading Category...</p>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto px-2 pb-24 md:pb-10">
      {/* --- STICKY HEADER --- */}
      <div className="sticky top-0 z-30 bg-gray-50/90 dark:bg-gray-900/90 backdrop-blur-md py-4 mb-6 border-b border-gray-200 dark:border-gray-800 -mx-2 px-4 md:rounded-b-2xl">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => navigate("/tour-categories")}
              className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="text-xl md:text-2xl font-black text-gray-900 dark:text-white truncate">
                {categoryId ? "Edit Category" : "New Category"}
              </h1>
              <p className="text-xs text-gray-500 truncate">
                {formData.name || "Enter category details"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {categoryId && (
              <button
                onClick={() => setShowModal(true)}
                className="p-2.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
                title="Delete Category"
              >
                <Trash2 size={20} />
              </button>
            )}
            <button
              onClick={handleSubmit}
              disabled={loading || uploading}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 md:px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-200 dark:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading || uploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span className="hidden sm:inline">
                    {uploading ? "Uploading..." : "Saving..."}
                  </span>
                </>
              ) : (
                <>
                  <Save size={18} />
                  <span className="hidden sm:inline">
                    {categoryId ? "Update" : "Create"}
                  </span>
                </>
              )}
              <span className="sm:hidden">{loading ? "..." : "Save"}</span>
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* GENERAL INFO SECTION */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6">
          <div className="flex items-center gap-2 text-indigo-600 font-black uppercase text-[10px] md:text-xs tracking-widest">
            <LayoutGrid size={16} /> General Details
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
            <TextInput
              label="Category Name *"
              value={formData.name}
              onChange={(value) => handleChange("name", value)}
              required
              placeholder="e.g., Adventure Tours"
            />

            <TextInput
              label="Slug"
              value={formData.slug}
              onChange={(value) => handleChange("slug", value)}
              placeholder="Will be auto-generated if empty"
              helperText="URL-friendly version of the name"
            />

            <div className="md:col-span-2">
              <TextArea
                label="Description"
                value={formData.description}
                onChange={(value) => handleChange("description", value)}
                rows={3}
                placeholder="Briefly describe what this category covers..."
              />
            </div>
          </div>
        </div>

        {/* IMAGE UPLOAD SECTION */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-indigo-600 font-black uppercase text-[10px] md:text-xs tracking-widest">
              <ImageIcon size={16} /> Category Image
            </div>
            {imagePreview && (
              <button
                type="button"
                onClick={handleRemoveImage}
                className="text-sm text-rose-500 hover:text-rose-700 flex items-center gap-1"
              >
                <X size={14} /> Remove Image
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Image Upload Area */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Upload Image
                </label>
                <span className="text-xs text-gray-500">Max 5MB</span>
              </div>

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors bg-gray-50/50 dark:bg-gray-900/50"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageSelect}
                  accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                  className="hidden"
                />

                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={
                        imagePreview.startsWith("data:")
                          ? imagePreview
                          : `${import.meta.env.VITE_API_IMG_URL}${imagePreview}`
                      }
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                      <div className="text-white text-sm font-medium">
                        Click to change
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="w-12 h-12 mx-auto bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center">
                      <Upload className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-700 dark:text-gray-300">
                        Click to upload image
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Supports JPG, PNG, WebP, GIF
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Display Order & Status */}
            <div className="space-y-6">
              <NumberInput
                label="Display Order"
                value={formData.display_order}
                onChange={(value) =>
                  handleChange("display_order", Number(value))
                }
                min={0}
                helperText="Lower numbers appear first"
              />

              <div className="pt-4">
                <Checkbox
                  label={
                    <div className="flex items-center gap-2">
                      {formData.is_active ? (
                        <Eye size={16} className="text-green-600" />
                      ) : (
                        <EyeOff size={16} className="text-gray-500" />
                      )}
                      <span>
                        {formData.is_active
                          ? "Category is visible to users"
                          : "Category is hidden from users"}
                      </span>
                    </div>
                  }
                  checked={formData.is_active}
                  onChange={(e) => handleChange("is_active", e.target.checked)}
                />
              </div>
            </div>
          </div>

          {/* Alternative: Direct URL Input */}
          <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
            <TextInput
              label="Or enter image URL"
              value={formData.image_url}
              onChange={(value) => handleChange("image_url", value)}
              placeholder="https://example.com/image.jpg"
              helperText="Use this if image is already hosted elsewhere"
            />
          </div>
        </div>

        {/* SEO SECTION */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6">
          <div className="flex items-center gap-2 text-indigo-600 font-black uppercase text-[10px] md:text-xs tracking-widest">
            <Search size={16} /> Search Optimization
          </div>

          <div className="space-y-5">
            <TextInput
              label="Meta Title"
              value={formData.meta_title}
              onChange={(value) => handleChange("meta_title", value)}
              placeholder="Search engine title (recommended < 60 chars)"
              maxLength={60}
              helperText={`${formData.meta_title?.length || 0}/60 characters`}
            />

            <TextArea
              label="Meta Description"
              value={formData.meta_description}
              onChange={(value) => handleChange("meta_description", value)}
              rows={2}
              placeholder="Summarize this category for search results..."
              maxLength={160}
              helperText={`${formData.meta_description?.length || 0}/160 characters`}
            />

            {/* Google Preview */}
            <div className="p-4 bg-blue-50/50 dark:bg-gray-900/50 rounded-xl border border-blue-100 dark:border-gray-700">
              <p className="text-[10px] font-bold text-blue-600 uppercase mb-2 tracking-tight">
                Search Preview
              </p>
              <h4 className="text-blue-700 dark:text-blue-400 font-medium truncate">
                {formData.meta_title || formData.name || "Category Title"}
              </h4>
              <p className="text-green-700 dark:text-green-400 text-xs truncate">
                yoursite.com/categories/{formData.slug || "category-slug"}
              </p>
              <p className="text-gray-500 dark:text-gray-400 text-xs line-clamp-2 mt-1">
                {formData.meta_description ||
                  "Add a meta description to see how this appears in search results."}
              </p>
            </div>
          </div>
        </div>
      </form>

      <ConfirmModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleDelete}
        title="Delete Category"
        message={`Are you sure you want to delete "${formData.name}"? This action cannot be undone.`}
        confirmText="Yes, Delete"
        cancelText="Cancel"
        confirmVariant="danger"
      />

      {/* Upload Progress Indicator */}
      {(loading || uploading) && (
        <div className="fixed bottom-6 right-6 bg-white dark:bg-gray-800 shadow-xl rounded-xl p-4 border border-gray-200 dark:border-gray-700 flex items-center gap-3">
          <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <div>
            <p className="font-medium text-sm">
              {uploading ? "Uploading image..." : "Saving category..."}
            </p>
            <p className="text-xs text-gray-500">Please wait...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default TourCategoryForm;
