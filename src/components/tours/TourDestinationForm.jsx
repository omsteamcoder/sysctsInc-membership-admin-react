import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toursApi } from "../../lib/api-client";
import { useToast } from "../../contexts/ToastContext";
import {
  ArrowLeft,
  Trash2,
  Save,
  MapPin,
  Search,
  Image as ImageIcon,
  Sparkles,
  Clock,
  Upload,
  X,
  Plus,
} from "lucide-react";

import TextInput from "../form/TextInput";
import NumberInput from "../form/NumberInput";
import TextArea from "../form/TextArea";
import Checkbox from "../form/CheckBox";
import ArrayInput from "../form/ArrayInput";
import ConfirmModal from "../common/ConfirmModal";

const TourDestinationForm = ({ onSuccess }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [removedGalleryUrls, setRemovedGalleryUrls] = useState([]);
  const mainFileInputRef = useRef(null);
  const galleryFileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    state: "Tamil Nadu",
    description: "",
    highlights: "",
    best_time_to_visit: "",
    image_url: "",
    gallery: [],
    is_popular: false,
    display_order: 0,
    meta_title: "",
    meta_description: "",
    is_active: true,
  });

  useEffect(() => {
    if (id) {
      loadDestination();
    }
  }, [id]);

  useEffect(() => {
    if (formData.image_url) {
      setImagePreview(formData.image_url);
    }
  }, [formData.image_url]);
  const loadDestination = async () => {
    try {
      setLoading(true);

      // For now, use getAllDestinations as a workaround
      const destinations = await toursApi.getAllDestinations();
      const destination = destinations.find(
        (dest) => dest.id === parseInt(id, 10),
      );

      if (destination) {
        // TEMPORARY FIX: Clean up gallery data
        let galleryArray = [];
        if (destination.gallery) {
          // Handle various gallery formats
          if (Array.isArray(destination.gallery)) {
            galleryArray = destination.gallery;
          } else if (typeof destination.gallery === "string") {
            try {
              // Try to parse as JSON
              const parsed = JSON.parse(destination.gallery);
              if (Array.isArray(parsed)) {
                galleryArray = parsed;
              }
            } catch (error) {
              // If not JSON, try splitting by comma
              galleryArray = destination.gallery
                .split(",")
                .map((item) => item.trim())
                .filter((item) => item && item.startsWith("/uploads/"));
            }
          }
        }

        // Remove duplicates and empty items
        const uniqueGallery = [
          ...new Set(
            galleryArray.filter(
              (url) =>
                url &&
                typeof url === "string" &&
                url.trim() !== "" &&
                url.startsWith("/uploads/"),
            ),
          ),
        ];

        console.log("Cleaned gallery:", uniqueGallery);

        setFormData({
          ...destination,
          gallery: uniqueGallery,
        });

        // Reset removed images
        setRemovedGalleryUrls([]);

        // Initialize gallery previews - for existing images, use the full URL
        const previews = uniqueGallery.map((url) => ({
          url: url, // This is just the relative path
          isNew: false,
          file: null, // No file for existing images
        }));
        setGalleryPreviews(previews);

        // Set main image preview - also just the relative path
        if (destination.image_url) {
          setImagePreview(destination.image_url);
        }
      } else {
        throw new Error("Destination not found");
      }
    } catch (error) {
      console.error("Error loading destination:", error);
      showToast("Error loading destination", "error");
      navigate("/tour-destinations");
    } finally {
      setLoading(false);
    }
  };
  const getImageSrc = (image) => {
    if (!image || !image.url) return "";

    // If it's a data URL (new upload), use it directly
    if (image.url.startsWith("data:image/")) {
      return image.url;
    }

    // If it's a relative path (existing image), prepend the base URL
    return `${import.meta.env.VITE_API_IMG_URL || ""}${image.url}`;
  };
  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        showToast("Please select an image file", "error");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        showToast("Image size should be less than 5MB", "error");
        return;
      }

      setImageFile(file);

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result); // This will be a data URL
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGalleryImagesChange = (e) => {
    const files = Array.from(e.target.files);

    // Validate files
    const validFiles = files.filter((file) => {
      if (!file.type.startsWith("image/")) {
        showToast(`Skipped ${file.name}: Not an image file`, "warning");
        return false;
      }

      if (file.size > 5 * 1024 * 1024) {
        showToast(`Skipped ${file.name}: File too large (>5MB)`, "warning");
        return false;
      }

      return true;
    });

    // Add new files to galleryFiles state
    setGalleryFiles((prev) => [...prev, ...validFiles]);

    // Create previews for new files
    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setGalleryPreviews((prev) => [
          ...prev,
          {
            url: reader.result, // This is a data URL
            name: file.name,
            isNew: true,
            file: file, // Store the file reference
          },
        ]);
      };
      reader.readAsDataURL(file);
    });

    // Reset file input
    if (galleryFileInputRef.current) {
      galleryFileInputRef.current.value = "";
    }
  };

  const handleRemoveMainImage = () => {
    setImageFile(null);
    setImagePreview("");
    setFormData((prev) => ({ ...prev, image_url: "" }));
    if (mainFileInputRef.current) {
      mainFileInputRef.current.value = "";
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleRemoveGalleryImage = (index) => {
    const imageToRemove = galleryPreviews[index];

    // Check if it's an existing image (has URL and not marked as new)
    if (!imageToRemove.isNew && imageToRemove.url) {
      // Add to removed URLs list for backend
      setRemovedGalleryUrls((prev) => [...prev, imageToRemove.url]);

      // Also remove from formData.gallery if it exists there
      if (formData.gallery && formData.gallery.includes(imageToRemove.url)) {
        const newGallery = formData.gallery.filter(
          (url) => url !== imageToRemove.url,
        );
        setFormData((prev) => ({ ...prev, gallery: newGallery }));
      }
    } else if (imageToRemove.isNew) {
      // Remove from galleryFiles if it's a newly uploaded file
      setGalleryFiles((prev) => prev.filter((_, i) => i !== index));
    }

    // Remove from previews
    setGalleryPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // Update the handleSubmit function to include removedImages in the payload:
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    // Validate required fields
    if (!formData.name.trim()) {
      showToast("Destination name is required", "error");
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
      const formDataToSend = new FormData();

      // Add all text fields
      const textFields = [
        "name",
        "slug",
        "state",
        "description",
        "highlights",
        "best_time_to_visit",
        "meta_title",
        "meta_description",
      ];

      textFields.forEach((field) => {
        if (formData[field] !== undefined && formData[field] !== null) {
          formDataToSend.append(field, formData[field].toString());
        }
      });

      // Add boolean fields
      formDataToSend.append("is_popular", formData.is_popular.toString());
      formDataToSend.append("is_active", formData.is_active.toString());
      formDataToSend.append("display_order", formData.display_order.toString());

      // Add slug
      formDataToSend.set("slug", slug);

      // Add main image if uploaded
      if (imageFile) {
        formDataToSend.append("image", imageFile);
      }

      // Add gallery files
      galleryFiles.forEach((file) => {
        formDataToSend.append("gallery_files", file);
      });

      // Add existing gallery URLs (excluding removed ones)
      const currentGalleryUrls = galleryPreviews
        .filter((img) => !img.isNew && img.url)
        .map((img) => img.url);

      if (currentGalleryUrls.length > 0) {
        formDataToSend.append("gallery", JSON.stringify(currentGalleryUrls));
      }

      // Add removed images information for backend cleanup
      if (removedGalleryUrls.length > 0) {
        formDataToSend.append(
          "removedImages",
          JSON.stringify(removedGalleryUrls),
        );
      }

      let result;
      if (id) {
        // Always use the file upload endpoint for updates
        result = await toursApi.updateDestinationWithImage(id, formDataToSend);
        showToast("Destination updated successfully!", "success");
      } else {
        // For create, remove the removedImages field
        if (formDataToSend.has("removedImages")) {
          formDataToSend.delete("removedImages");
        }

        if (imageFile || galleryFiles.length > 0) {
          result = await toursApi.createDestinationWithImage(formDataToSend);
        } else {
          const createData = {
            ...formData,
            slug,
            gallery: currentGalleryUrls,
          };
          result = await toursApi.createDestination(createData);
        }
        showToast("Destination created successfully!", "success");
      }

      // Reset removed images list
      setRemovedGalleryUrls([]);

      if (onSuccess) {
        onSuccess(result);
      } else {
        navigate("/tour-destinations");
      }
    } catch (error) {
      console.error("Error saving destination:", error);
      showToast(
        error.response?.data?.message || "Error saving destination",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };
  const handleDelete = async () => {
    try {
      await toursApi.deleteDestination(id);
      showToast("Destination deleted successfully!", "success");
      navigate("/tour-destinations");
    } catch (error) {
      showToast(error.message || "Error deleting destination", "error");
    }
    setShowModal(false);
  };

  if (loading && id && !formData.name) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 font-medium">Loading Destination...</p>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto px-2 pb-20 md:pb-10">
      {/* --- RESPONSIVE STICKY HEADER --- */}
      <div className="sticky top-0 z-30 bg-gray-50/90 dark:bg-gray-900/90 backdrop-blur-md py-4 mb-6 border-b border-gray-200 dark:border-gray-800 -mx-2 px-4 md:rounded-b-2xl">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => navigate("/tour-destinations")}
              className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="text-xl md:text-2xl font-black text-gray-900 dark:text-white truncate">
                {id ? "Edit Destination" : "New Destination"}
              </h1>
              <p className="text-xs text-gray-500 truncate">
                {formData.name || "Enter location details"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {id && (
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="p-2.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
              >
                <Trash2 size={20} />
              </button>
            )}
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 md:px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-200 dark:shadow-none transition-all disabled:opacity-50"
            >
              <Save size={18} />
              <span className="hidden sm:inline">
                {loading ? "Saving..." : id ? "Update" : "Create"}
              </span>
              <span className="sm:hidden">{loading ? "..." : "Save"}</span>
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* BASIC INFORMATION */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6">
          <div className="flex items-center gap-2 text-blue-600 font-black uppercase text-[10px] tracking-widest">
            <MapPin size={16} /> Location Details
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
            <TextInput
              label="Destination Name"
              value={formData.name}
              onChange={(value) => handleChange("name", value)}
              required
              placeholder="e.g., Ooty"
            />
            <TextInput
              label="State"
              value={formData.state}
              onChange={(value) => handleChange("state", value)}
              placeholder="e.g., Tamil Nadu"
            />
            <div className="md:col-span-2">
              <TextArea
                label="Full Description"
                value={formData.description}
                onChange={(value) => handleChange("description", value)}
                rows={4}
                placeholder="Write a compelling story about this place..."
              />
            </div>
          </div>
        </div>

        {/* MEDIA & GALLERY - UPDATED FOR FILE UPLOAD */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6">
          <div className="flex items-center gap-2 text-blue-600 font-black uppercase text-[10px] tracking-widest">
            <ImageIcon size={16} /> Media Assets
          </div>

          {/* Main Image Upload */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Main Featured Image
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Upload Image
                    </label>
                    <div className="flex items-center gap-3">
                      <label className="flex-1">
                        <div className="flex items-center justify-center px-4 py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl hover:border-blue-500 dark:hover:border-blue-500 transition-colors cursor-pointer">
                          <input
                            ref={mainFileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleMainImageChange}
                            className="hidden"
                          />
                          <div className="text-center">
                            <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Click to upload image
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              PNG, JPG, WEBP up to 5MB
                            </p>
                          </div>
                        </div>
                      </label>
                      {imageFile && (
                        <button
                          type="button"
                          onClick={handleRemoveMainImage}
                          className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg"
                        >
                          <X size={20} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Show URL input only if no file is selected */}
                  {!imageFile && (
                    <TextInput
                      label="Or enter Image URL"
                      value={formData.image_url}
                      onChange={(value) => handleChange("image_url", value)}
                      placeholder="https://example.com/image.jpg"
                    />
                  )}
                </div>
              </div>
              <NumberInput
                label="Display Order"
                value={formData.display_order}
                onChange={(value) =>
                  handleChange("display_order", parseInt(value, 10))
                }
                min={0}
              />
            </div>

            {imagePreview && (
              <div className="relative aspect-video md:aspect-[21/9] rounded-2xl overflow-hidden border dark:border-gray-700">
                <img
                  src={getImageSrc({ url: imagePreview, isNew: !!imageFile })}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-4">
                  <span className="text-white text-xs font-bold">
                    {imageFile ? "New Image Preview" : "Featured Image"}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Gallery Images Upload */}
          <div className="border-t dark:border-gray-700 pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Gallery Images
              </h3>
              <label className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors">
                <Plus size={16} />
                <span className="text-sm font-medium">Add Images</span>
                <input
                  ref={galleryFileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryImagesChange}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {galleryPreviews.map((image, index) => (
                <div key={index} className="relative group">
                  <div className="aspect-square rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                    <img
                      src={getImageSrc(image)}
                      alt={`Gallery ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveGalleryImage(index)}
                    className="absolute top-1 right-1 p-1 bg-rose-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* TRAVEL INSIGHTS */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6">
          <div className="flex items-center gap-2 text-blue-600 font-black uppercase text-[10px] tracking-widest">
            <Sparkles size={16} /> Travel Insights
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <TextArea
              label="Key Highlights"
              value={formData.highlights}
              onChange={(value) => handleChange("highlights", value)}
              rows={3}
              placeholder="Top sights (e.g., Nilgiri Mountain Railway, Botanical Garden)"
            />
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-gray-400" />
                <span className="text-sm font-medium">Seasonal Info</span>
              </div>
              <TextArea
                label="Best Time to Visit"
                value={formData.best_time_to_visit}
                onChange={(value) => handleChange("best_time_to_visit", value)}
                rows={2}
                placeholder="e.g., October to June"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <Checkbox
              label="Mark as Popular Destination"
              checked={formData.is_popular}
              onChange={(e) => handleChange("is_popular", e.target.checked)}
            />
            <Checkbox
              label="Visible to Users"
              checked={formData.is_active}
              onChange={(e) => handleChange("is_active", e.target.checked)}
            />
          </div>
        </div>

        {/* SEO SETTINGS */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6">
          <div className="flex items-center gap-2 text-blue-600 font-black uppercase text-[10px] tracking-widest">
            <Search size={16} /> SEO & Discoverability
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <TextInput
              label="URL Slug"
              value={formData.slug}
              onChange={(value) => handleChange("slug", value)}
              placeholder="leave-blank-to-autogenerate"
            />
            <TextInput
              label="Meta Title"
              value={formData.meta_title}
              onChange={(value) => handleChange("meta_title", value)}
              placeholder="Google search title"
            />
            <div className="md:col-span-2">
              <TextArea
                label="Meta Description"
                value={formData.meta_description}
                onChange={(value) => handleChange("meta_description", value)}
                rows={2}
                placeholder="Brief summary for search engines..."
              />
            </div>
          </div>
        </div>
      </form>

      <ConfirmModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleDelete}
        title="Delete Destination"
        message={`Are you sure you want to delete "${formData.name}"? This action is permanent.`}
        confirmText="Confirm Delete"
        cancelText="Keep Destination"
      />
    </div>
  );
};

export default TourDestinationForm;
