import React, { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { toursApi } from "../../lib/api-client";
import { useToast } from "../../contexts/ToastContext";
import {
  Info,
  Image,
  Search,
  Calendar,
  Trash2,
  Save,
  X,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Camera,
  Upload,
  ChevronLeft,
} from "lucide-react";
import TextInput from "../form/TextInput";
import NumberInput from "../form/NumberInput";
import Select from "../form/Select";
import TextArea from "../form/TextArea";
import ConfirmModal from "../common/ConfirmModal";
import ArrayInput from "../form/ArrayInput";
import Checkbox from "../form/CheckBox";

const TourPackageForm = ({ tourId: propTourId, onSuccess }) => {
  const { id: paramTourId } = useParams();
  const tourId = propTourId || parseInt(paramTourId, 10);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");
  const [errors, setErrors] = useState({});
  const [uploadingImages, setUploadingImages] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    category_id: "",
    short_description: "",
    detailed_description: "",
    duration_days: 1,
    duration_nights: 0,
    difficulty_level: "Easy",
    min_participants: 1,
    max_participants: "",
    base_price: 0,
    discounted_price: "",
    is_discount_active: false,
    commission_percentage: 0,
    includes: ["Accommodation", "Meals", "Transport"],
    excludes: ["Personal Expenses", "Travel Insurance"],
    highlights: [],
    itinerary: [],
    main_image: "",
    gallery: [],
    destination_ids: [],
    is_active: true,
    is_featured: false,
    is_best_seller: false,
    meta_title: "",
    meta_description: "",
    meta_keywords: [],
  });

  // Image upload state
  const [imageUploads, setImageUploads] = useState({
    main_image: {
      file: null,
      preview: "",
    },
    gallery: {
      files: [],
      previews: [],
    },
  });

  const difficultyOptions = [
    { value: "Easy", label: "Easy" },
    { value: "Moderate", label: "Moderate" },
    { value: "Difficult", label: "Difficult" },
  ];

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      if (imageUploads.main_image.preview) {
        URL.revokeObjectURL(imageUploads.main_image.preview);
      }
      imageUploads.gallery.previews.forEach((preview) => {
        URL.revokeObjectURL(preview.previewUrl);
      });
    };
  }, [imageUploads]);

  useEffect(() => {
    loadCategories();
    loadDestinations();
    if (tourId) loadTourPackage();
  }, [tourId]);

  const loadCategories = async () => {
    try {
      const data = await toursApi.getAllCategories(false);
      setCategories(data.map((cat) => ({ value: cat.id, label: cat.name })));
    } catch (error) {
      showToast("Error loading categories", "error");
    }
  };

  const loadDestinations = async () => {
    try {
      const data = await toursApi.getAllDestinations({ is_active: true });
      setDestinations(
        data.map((dest) => ({ value: dest.id, label: dest.name })),
      );
    } catch (error) {
      showToast("Error loading destinations", "error");
    }
  };

  const loadTourPackage = async () => {
    try {
      setLoading(true);
      const tour = await toursApi.getPackageById(tourId);

      console.log("Loaded tour data:", {
        gallery: tour.gallery,
        galleryType: typeof tour.gallery,
        galleryLength: tour.gallery?.length,
        galleryRaw: tour.gallery,
      });

      // Transform API response to match form structure
      setFormData({
        name: tour.name || "",
        slug: tour.slug || "",
        category_id: tour.category_id || "",
        short_description: tour.short_description || "",
        detailed_description: tour.detailed_description || "",
        duration_days: tour.duration_days || 1,
        duration_nights: tour.duration_nights || 0,
        difficulty_level: tour.difficulty_level || "Easy",
        min_participants: tour.min_participants || 1,
        max_participants: tour.max_participants || "",
        base_price: tour.base_price || 0,
        discounted_price: tour.discounted_price || "",
        is_discount_active: tour.is_discount_active || false,
        commission_percentage: tour.commission_percentage || 0,
        includes: Array.isArray(tour.includes) ? tour.includes : [],
        excludes: Array.isArray(tour.excludes) ? tour.excludes : [],
        highlights: Array.isArray(tour.highlights) ? tour.highlights : [],
        itinerary: Array.isArray(tour.itinerary) ? tour.itinerary : [],
        main_image: tour.main_image || "",

        // Fix gallery loading - handle all possible formats
        gallery: (() => {
          if (!tour.gallery) return [];
          if (Array.isArray(tour.gallery)) {
            return tour.gallery.filter((img) => img && typeof img === "string");
          }
          if (typeof tour.gallery === "string") {
            try {
              const parsed = JSON.parse(tour.gallery);
              if (Array.isArray(parsed)) {
                return parsed.filter((img) => img && typeof img === "string");
              }
            } catch {
              return [tour.gallery].filter(
                (img) => img && typeof img === "string",
              );
            }
          }
          return [];
        })(),

        destination_ids: tour.destinations?.map((d) => d.id) || [],
        is_active: tour.is_active !== undefined ? tour.is_active : true,
        is_featured: tour.is_featured || false,
        is_best_seller: tour.is_best_seller || false,
        meta_title: tour.meta_title || "",
        meta_description: tour.meta_description || "",
        meta_keywords: Array.isArray(tour.meta_keywords)
          ? tour.meta_keywords
          : [],
      });

      // Clear upload state
      setImageUploads({
        main_image: { file: null, preview: "" },
        gallery: { files: [], previews: [] },
      });
    } catch (error) {
      showToast("Error loading tour package", "error");
      navigate("/tour-packages");
    } finally {
      setLoading(false);
    }
  };
  const getImageUrl = (url) => {
    if (!url) return "";

    // Handle blob URLs for previews
    if (url.startsWith("blob:")) return url;

    // Handle full URLs
    if (url.startsWith("http")) return url;

    // Handle relative paths
    const baseUrl = import.meta.env.VITE_API_IMG_URL || "";
    return `${baseUrl}${url.startsWith("/") ? url : `/${url}`}`;
  };

  const handleMainImageUpload = (file) => {
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);

    setImageUploads((prev) => ({
      ...prev,
      main_image: {
        file,
        preview: previewUrl,
      },
    }));

    // For immediate display, but actual upload happens on form submit
    showToast("Main image selected. Will upload when you save.", "info");
  };

  const handleGalleryUpload = (files) => {
    if (!files || files.length === 0) return;

    const newFiles = Array.from(files);
    const newPreviews = newFiles.map((file) => ({
      id: crypto.randomUUID(),
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setImageUploads((prev) => ({
      ...prev,
      gallery: {
        files: [...prev.gallery.files, ...newFiles],
        previews: [...prev.gallery.previews, ...newPreviews],
      },
    }));

    showToast(
      `${newFiles.length} images selected. Will upload when you save.`,
      "info",
    );
  };

  const removeMainImage = () => {
    if (imageUploads.main_image.preview) {
      URL.revokeObjectURL(imageUploads.main_image.preview);
    }

    setImageUploads((prev) => ({
      ...prev,
      main_image: { file: null, preview: "" },
    }));

    // Also remove from form data if it was already saved
    setFormData((prev) => ({ ...prev, main_image: "" }));
  };

  const removeGalleryImage = (index, isPreview = false) => {
    if (isPreview) {
      // Remove from previews
      const preview = imageUploads.gallery.previews[index];
      if (preview?.previewUrl) {
        URL.revokeObjectURL(preview.previewUrl);
      }

      setImageUploads((prev) => ({
        ...prev,
        gallery: {
          files: prev.gallery.files.filter((_, i) => i !== index),
          previews: prev.gallery.previews.filter((_, i) => i !== index),
        },
      }));
    } else {
      // Remove from saved gallery
      const newGallery = [...formData.gallery];
      newGallery.splice(index, 1);
      setFormData((prev) => ({ ...prev, gallery: newGallery }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.slug.trim()) newErrors.slug = "Slug is required";
    if (!formData.category_id) newErrors.category_id = "Category is required";
    if (!formData.duration_days || formData.duration_days < 1)
      newErrors.duration_days = "Duration must be at least 1 day";
    if (formData.base_price < 0)
      newErrors.base_price = "Price cannot be negative";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleArrayChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item),
    }));
  };

  const uploadImages = async (tourId) => {
    const uploadedImages = {
      main_image: formData.main_image,
      gallery: [...formData.gallery],
    };

    try {
      // Upload main image if exists
      if (imageUploads.main_image.file) {
        setUploadingImages(true);
        const mainFormData = new FormData();
        mainFormData.append("main_image", imageUploads.main_image.file);

        const response = await toursApi.updateTourPackage(tourId, mainFormData);
        if (response.data?.main_image) {
          uploadedImages.main_image = response.data.main_image;
        }
      }

      // Upload gallery images if exist
      if (imageUploads.gallery.files.length > 0) {
        const galleryFormData = new FormData();
        imageUploads.gallery.files.forEach((file) => {
          galleryFormData.append("images", file);
        });

        const galleryResponse = await toursApi.uploadGalleryImages(
          tourId,
          galleryFormData,
        );
        if (galleryResponse.data) {
          uploadedImages.gallery = [
            ...uploadedImages.gallery,
            ...galleryResponse.data,
          ];
        }
      }

      return uploadedImages;
    } catch (error) {
      console.error("Image upload error:", error);
      throw error;
    } finally {
      setUploadingImages(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    try {
      // Prepare form data for API
      const payload = {
        ...formData,
        // Convert empty strings to null for optional fields
        max_participants: formData.max_participants || undefined,
        discounted_price: formData.discounted_price || undefined,
        commission_percentage: formData.commission_percentage || 0,
      };

      // Remove empty arrays that might cause issues
      if (payload.highlights.length === 0) delete payload.highlights;
      if (payload.itinerary.length === 0) delete payload.itinerary;
      if (payload.meta_keywords.length === 0) delete payload.meta_keywords;

      let result;

      if (!tourId) {
        // CREATE new tour package - use FormData
        const createFormData = new FormData();

        // Add all non-file fields to FormData
        Object.keys(payload).forEach((key) => {
          if (key !== "main_image" && key !== "gallery") {
            const value = payload[key];
            if (Array.isArray(value)) {
              // For CREATE: send each array item as separate field
              value.forEach((item, index) => {
                createFormData.append(`${key}[${index}]`, item);
              });
            } else if (value !== undefined && value !== null) {
              createFormData.append(key, value.toString());
            }
          }
        });

        // Add main image file if exists
        if (imageUploads.main_image.file) {
          createFormData.append("main_image", imageUploads.main_image.file);
        }

        result = await toursApi.createTourPackage(createFormData);
        console.log("Create result:", result);

        // Upload gallery images separately
        if (imageUploads.gallery.files.length > 0) {
          await toursApi.uploadGalleryImages(
            result.data.id, // Use result.data.id, not result.id
            imageUploads.gallery.files,
          );
        }

        showToast("Tour package created successfully", "success");
        navigate(`/tour-packages`);
      } else {
        // UPDATE existing tour package

        // Check if we need FormData (if there's a file) or regular JSON
        if (imageUploads.main_image.file) {
          // Has file, use FormData
          const updateFormData = new FormData();

          // Add all fields to FormData
          Object.keys(payload).forEach((key) => {
            if (key !== "main_image" && key !== "gallery") {
              const value = payload[key];
              if (Array.isArray(value)) {
                // For FormData: send arrays as JSON strings
                updateFormData.append(key, JSON.stringify(value));
              } else if (value !== undefined && value !== null) {
                updateFormData.append(key, value.toString());
              }
            }
          });

          // Add main image file
          updateFormData.append("main_image", imageUploads.main_image.file);

          result = await toursApi.updateTourPackage(tourId, updateFormData);
        } else {
          // No file, send as regular JSON
          // Ensure all arrays are properly formatted
          const updatePayload = {
            ...payload,
            // Make sure arrays are included even if empty
            includes: payload.includes || [],
            excludes: payload.excludes || [],
            destination_ids: payload.destination_ids || [],
            meta_keywords: payload.meta_keywords || [],
          };

          // Remove undefined values
          Object.keys(updatePayload).forEach((key) => {
            if (updatePayload[key] === undefined) {
              delete updatePayload[key];
            }
          });

          result = await toursApi.updateTourPackage(tourId, updatePayload);
        }

        // Upload new gallery images
        if (imageUploads.gallery.files.length > 0) {
          await toursApi.uploadGalleryImages(
            tourId,
            imageUploads.gallery.files,
          );
        }

        showToast("Tour package updated successfully", "success");
        navigate("/tour-packages");
      }
    } catch (err) {
      console.error("Save error:", err);
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Error saving package";
      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await toursApi.deleteTourPackage(tourId);
      showToast("Package deleted", "success");
      navigate("/tour-packages");
    } catch (error) {
      showToast("Error deleting package", "error");
    }
    setShowModal(false);
  };

  if (loading && tourId && !formData.name) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="mt-4 font-bold text-gray-500">Loading Tour Details...</p>
      </div>
    );
  }

  const tabs = [
    {
      id: "basic",
      label: "General",
      labelFull: "General Information",
      icon: Info,
    },
    { id: "images", label: "Media", labelFull: "Media & Gallery", icon: Image },
    { id: "seo", label: "SEO", labelFull: "SEO Settings", icon: Search },
  ];

  return (
    <div className="w-full mx-auto px-2 md:px-4 pb-20">
      {/* HEADER */}
      <div className="sticky top-0 z-30 bg-gray-50/95 dark:bg-gray-900/95 backdrop-blur-md py-3 md:py-4 mb-4 md:mb-6 border-b border-gray-200 dark:border-gray-800 -mx-2 px-4 md:mx-0 md:rounded-b-3xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <button
              onClick={() => navigate("/tour-packages")}
              className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-2 text-sm font-medium"
            >
              <ChevronLeft size={16} />
              Back to Tours
            </button>
            <h1 className="text-xl md:text-2xl font-black text-gray-900 dark:text-white truncate">
              {tourId ? "Edit Tour Package" : "Create New Tour Package"}
            </h1>
            <p className="text-xs md:text-sm text-gray-500 font-medium truncate">
              {formData.name || "Untitled Tour"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {tourId && (
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
              >
                <Trash2 size={20} />
              </button>
            )}

            <button
              onClick={() => navigate("/tour-packages")}
              className="px-3 py-1.5 text-sm text-gray-600 dark:text-gray-400 font-bold hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all"
            >
              Cancel
            </button>

            <button
              onClick={handleSubmit}
              disabled={loading || uploadingImages}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 md:px-6 py-2 rounded-xl text-sm md:text-base font-bold shadow-lg shadow-indigo-200 dark:shadow-none transition-all disabled:opacity-50"
            >
              <Save size={18} />
              <span className="hidden xs:inline">
                {uploadingImages
                  ? "Uploading..."
                  : tourId
                    ? "Update"
                    : "Create"}
              </span>
              <span className="xs:hidden">{loading ? "..." : "Save"}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 md:gap-8">
        <div className="lg:col-span-1">
          <div className="sticky top-24 z-20 bg-gray-50 dark:bg-gray-900 -mx-2 px-2 py-2 lg:p-0 lg:static">
            <div className="flex sm:flex-col overflow-x-auto sm:overflow-visible no-scrollbar gap-14 sm:gap-2 pb-2 sm:pb-0">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-none lg:w-full flex items-center gap-3 px-4 py-2.5 md:py-3 rounded-xl md:rounded-2xl font-bold transition-all whitespace-nowrap text-sm md:text-base ${
                    activeTab === tab.id
                      ? "bg-white dark:bg-gray-800 text-indigo-600 shadow-md ring-1 ring-black/5"
                      : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                  }`}
                >
                  <tab.icon size={18} />
                  <span className="hidden lg:inline">{tab.labelFull}</span>
                </button>
              ))}

              {tourId && (
                <Link
                  to={`/tour-packages/${tourId}/itinerary`}
                  className="flex-none lg:w-full flex items-center justify-between gap-3 px-4 py-2.5 md:py-3 rounded-xl md:rounded-2xl font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/10 hover:bg-emerald-100 transition-all border border-emerald-100 dark:border-emerald-900/30 whitespace-nowrap text-sm md:text-base"
                >
                  <span className="flex items-center gap-3">
                    <Calendar size={18} />
                    <span className="hidden lg:inline">Itinerary</span>
                  </span>
                  <ArrowRight size={14} className="hidden lg:block" />
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* MAIN FORM */}
        <div className="lg:col-span-3">
          <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
            {/* BASIC INFO TAB */}
            {activeTab === "basic" && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl md:rounded-3xl p-4 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4">
                <section className="space-y-4 md:space-y-6">
                  <div className="flex items-center gap-2 text-indigo-600 font-black uppercase text-[10px] md:text-xs tracking-widest">
                    <Info size={14} /> Basic Details
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    <TextInput
                      label="Tour Name *"
                      value={formData.name}
                      onChange={(value) => handleChange("name", value)}
                      required
                      error={errors.name}
                      placeholder="e.g. Majestic Tamil Nadu Tour"
                    />

                    <TextInput
                      label="URL Slug *"
                      value={formData.slug}
                      onChange={(value) => handleChange("slug", value)}
                      placeholder="auto-generated-slug"
                      error={errors.slug}
                    />

                    <Select
                      label="Tour Category *"
                      value={formData.category_id}
                      onChange={(value) => handleChange("category_id", value)}
                      options={categories}
                      error={errors.category_id}
                      required
                    />

                    <div className="space-y-2">
                      <label className="block text-sm font-black text-gray-700 dark:text-gray-300">
                        Destinations
                      </label>
                      <select
                        multiple
                        className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl md:rounded-2xl bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white focus:ring-2 focus:ring-indigo-500 transition-all min-h-[120px] md:min-h-[150px]"
                        value={formData.destination_ids}
                        onChange={(e) => {
                          const selected = Array.from(
                            e.target.selectedOptions,
                            (opt) => parseInt(opt.value),
                          );
                          handleChange("destination_ids", selected);
                        }}
                      >
                        {destinations.map((dest) => (
                          <option
                            key={dest.value}
                            value={dest.value}
                            className="py-2 px-2"
                          >
                            {dest.label}
                          </option>
                        ))}
                      </select>
                      <p className="text-[10px] text-gray-400 font-bold uppercase italic tracking-tighter">
                        Hold Cmd/Ctrl to select multiple
                      </p>
                    </div>
                  </div>
                </section>

                <hr className="border-gray-50 dark:border-gray-700" />

                <section className="space-y-4 md:space-y-6">
                  <div className="flex items-center gap-2 text-indigo-600 font-black uppercase text-[10px] md:text-xs tracking-widest">
                    <Calendar size={14} /> Duration & Difficulty
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                    <NumberInput
                      label="Days *"
                      value={formData.duration_days}
                      onChange={(v) => handleChange("duration_days", v)}
                      min={1}
                      error={errors.duration_days}
                      required
                    />

                    <NumberInput
                      label="Nights"
                      value={formData.duration_nights}
                      onChange={(v) => handleChange("duration_nights", v)}
                      min={0}
                    />

                    <div className="col-span-2 md:col-span-1">
                      <Select
                        label="Difficulty"
                        value={formData.difficulty_level}
                        onChange={(v) => handleChange("difficulty_level", v)}
                        options={difficultyOptions}
                      />
                    </div>

                    <div className="col-span-2 md:col-span-1">
                      <NumberInput
                        label="Commission %"
                        value={formData.commission_percentage}
                        onChange={(v) =>
                          handleChange("commission_percentage", v)
                        }
                        max={100}
                        step={0.5}
                      />
                    </div>
                  </div>
                </section>

                <hr className="border-gray-50 dark:border-gray-700" />

                <section className="space-y-4 md:space-y-6">
                  <div className="flex items-center gap-2 text-indigo-600 font-black uppercase text-[10px] md:text-xs tracking-widest">
                    <TrendingUp size={14} /> Pricing & Capacity
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                    <NumberInput
                      label="Base Price (₹) *"
                      value={formData.base_price}
                      onChange={(v) => handleChange("base_price", v)}
                      required
                      error={errors.base_price}
                      min={0}
                      step={100}
                    />

                    <NumberInput
                      label="Discount Price (₹)"
                      value={formData.discounted_price}
                      onChange={(v) => handleChange("discounted_price", v)}
                      min={0}
                      step={100}
                    />

                    <NumberInput
                      label="Min Pax"
                      value={formData.min_participants}
                      onChange={(v) => handleChange("min_participants", v)}
                      min={1}
                    />

                    <NumberInput
                      label="Max Pax"
                      value={formData.max_participants}
                      onChange={(v) => handleChange("max_participants", v)}
                      min={formData.min_participants}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl md:rounded-2xl border border-gray-100 dark:border-gray-700">
                    <Checkbox
                      label="Discount Active"
                      checked={formData.is_discount_active}
                      onChange={(e) =>
                        handleChange("is_discount_active", e.target.checked)
                      }
                    />

                    <Checkbox
                      label="Publicly Active"
                      checked={formData.is_active}
                      onChange={(e) =>
                        handleChange("is_active", e.target.checked)
                      }
                    />

                    <Checkbox
                      label="Featured Tour"
                      checked={formData.is_featured}
                      onChange={(e) =>
                        handleChange("is_featured", e.target.checked)
                      }
                    />

                    <Checkbox
                      label="Best Seller"
                      checked={formData.is_best_seller}
                      onChange={(e) =>
                        handleChange("is_best_seller", e.target.checked)
                      }
                    />
                  </div>
                </section>

                <section className="space-y-4 md:space-y-6">
                  <TextArea
                    label="Short Description"
                    value={formData.short_description}
                    onChange={(v) => handleChange("short_description", v)}
                    rows={2}
                    placeholder="Brief summary for listings"
                  />

                  <TextArea
                    label="Detailed Description"
                    value={formData.detailed_description}
                    onChange={(v) => handleChange("detailed_description", v)}
                    rows={6}
                    placeholder="Full tour description with details"
                  />
                </section>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                  <ArrayInput
                    label="What's Included"
                    values={formData.includes}
                    onChange={(v) => handleChange("includes", v)}
                    placeholder="Accommodation, Meals, Transport"
                  />

                  <ArrayInput
                    label="What's Excluded"
                    values={formData.excludes}
                    onChange={(v) => handleChange("excludes", v)}
                    placeholder="Personal Expenses, Travel Insurance"
                  />

                  <div className="md:col-span-2">
                    <ArrayInput
                      label="Tour Highlights"
                      values={formData.highlights}
                      onChange={(v) => handleChange("highlights", v)}
                      placeholder="Scenic views, Cultural experiences, Guided tours"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* IMAGES TAB */}
            {activeTab === "images" && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl md:rounded-3xl p-4 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4">
                {/* Main Image Section */}
                <section>
                  <div className="flex items-center gap-2 text-indigo-600 font-black uppercase text-[10px] md:text-xs tracking-widest mb-4 md:mb-6">
                    <Camera size={14} /> Cover Image
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-start">
                    <div className="space-y-4">
                      <div className="space-y-3">
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">
                          Upload Main Image
                        </label>
                        <div className="flex items-center gap-3">
                          <label className="flex-1 cursor-pointer">
                            <input
                              type="file"
                              className="hidden"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files[0];
                                if (file) handleMainImageUpload(file);
                              }}
                              disabled={uploadingImages}
                            />
                            <div className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl hover:border-indigo-500 transition-colors">
                              <Upload size={18} />
                              <span className="text-sm font-medium">
                                Choose Image
                              </span>
                            </div>
                          </label>
                          {uploadingImages && (
                            <div className="w-6 h-6 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">
                          Recommended: 1200×800 px, JPG/PNG/WebP, max 5MB
                        </p>
                      </div>

                      {/* Current Image URL Display */}
                      {formData.main_image &&
                        !imageUploads.main_image.preview && (
                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-600">
                              Current Image URL:
                            </label>
                            <input
                              type="text"
                              value={formData.main_image}
                              readOnly
                              className="w-full px-3 py-2 text-sm bg-gray-50 border rounded-lg"
                            />
                          </div>
                        )}
                    </div>

                    {/* Image Preview Area */}
                    <div className="space-y-4">
                      {/* Preview from upload */}
                      {imageUploads.main_image.preview && (
                        <div className="relative">
                          <div className="aspect-video rounded-2xl overflow-hidden bg-gray-100">
                            <img
                              src={imageUploads.main_image.preview}
                              alt="Upload preview"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={removeMainImage}
                            className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      )}

                      {/* Current saved image */}
                      {formData.main_image &&
                        !imageUploads.main_image.preview && (
                          <div className="relative aspect-video rounded-2xl overflow-hidden">
                            <img
                              src={getImageUrl(formData.main_image)}
                              alt="Current main image"
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setFormData((prev) => ({
                                  ...prev,
                                  main_image: "",
                                }));
                                showToast(
                                  "Main image will be removed on save",
                                  "info",
                                );
                              }}
                              className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        )}

                      {/* No image state */}
                      {!formData.main_image &&
                        !imageUploads.main_image.preview && (
                          <div className="aspect-video rounded-2xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400">
                            <Camera size={48} className="mb-2" />
                            <p className="text-sm font-medium">
                              No main image set
                            </p>
                          </div>
                        )}
                    </div>
                  </div>
                </section>

                <hr className="border-gray-50 dark:border-gray-700" />

                {/* Gallery Section */}
                <section>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 md:mb-6">
                    <div className="flex items-center gap-2 text-indigo-600 font-black uppercase text-[10px] md:text-xs tracking-widest">
                      <Image size={14} /> Gallery Photos
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          multiple
                          onChange={(e) => {
                            const files = Array.from(e.target.files);
                            if (files.length > 0) handleGalleryUpload(files);
                          }}
                          disabled={uploadingImages}
                        />
                        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors">
                          <Upload size={16} />
                          <span className="font-medium">Add Images</span>
                        </div>
                      </label>
                      <span className="text-xs text-gray-500">
                        {formData.gallery.length +
                          imageUploads.gallery.previews.length}{" "}
                        total
                      </span>
                    </div>
                  </div>

                  {/* Gallery Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
                    {/* Saved gallery images */}
                    {formData.gallery.map((imgUrl, index) => {
                      console.log(
                        `Gallery image ${index}:`,
                        imgUrl,
                        "URL:",
                        getImageUrl(imgUrl),
                      );
                      return (
                        <div
                          key={`gallery-${index}-${imgUrl}`}
                          className="group relative aspect-square rounded-xl md:rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-700"
                        >
                          <img
                            src={getImageUrl(imgUrl)}
                            alt={`Gallery image ${index + 1}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              console.error(`Failed to load image: ${imgUrl}`);
                              e.target.src =
                                "https://via.placeholder.com/300x300?text=Image+Not+Found";
                            }}
                          />

                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button
                              type="button"
                              onClick={() => removeGalleryImage(index)}
                              className="p-2 bg-white text-red-600 rounded-full shadow-lg hover:bg-red-50 transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {/* Preview images */}
                    {imageUploads.gallery.previews.map((preview, index) => (
                      <div
                        key={`preview-${preview.id}`}
                        className="group relative aspect-square rounded-xl md:rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-700"
                      >
                        <img
                          src={preview.previewUrl}
                          alt={`Uploading ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => removeGalleryImage(index, true)}
                            className="p-2 bg-white text-red-600 rounded-full shadow-lg hover:bg-red-50 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}

                    {/* Empty State */}
                    {formData.gallery.length === 0 &&
                      imageUploads.gallery.previews.length === 0 && (
                        <div className="col-span-full py-12 text-center border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl md:rounded-3xl">
                          <Image
                            className="mx-auto mb-3 text-gray-300"
                            size={40}
                          />
                          <p className="text-gray-400 font-medium text-sm mb-2">
                            No gallery images yet
                          </p>
                          <p className="text-xs text-gray-500">
                            Upload images to showcase your tour
                          </p>
                        </div>
                      )}
                  </div>
                </section>
              </div>
            )}

            {/* SEO TAB */}
            {activeTab === "seo" && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl md:rounded-3xl p-4 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4 md:space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <div className="flex items-center gap-2 text-indigo-600 font-black uppercase text-[10px] md:text-xs tracking-widest mb-2">
                  <ShieldCheck size={14} /> Search Optimization
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <TextInput
                    label="Meta Title"
                    value={formData.meta_title}
                    onChange={(v) => handleChange("meta_title", v)}
                    placeholder="Keep it under 60 characters"
                    maxLength={60}
                  />

                  <ArrayInput
                    label="Meta Keywords"
                    values={formData.meta_keywords}
                    onChange={(v) => handleChange("meta_keywords", v)}
                    placeholder="e.g. pilgrimage, temple tour, south india"
                  />
                </div>

                <TextArea
                  label="Meta Description"
                  value={formData.meta_description}
                  onChange={(v) => handleChange("meta_description", v)}
                  rows={3}
                  placeholder="Brief summary for search engine results"
                  maxLength={160}
                />

                {/* Google Preview */}
                <div className="mt-4 md:mt-8 p-4 md:p-6 bg-blue-50/50 dark:bg-gray-900 rounded-xl md:rounded-2xl border border-blue-100 dark:border-gray-700">
                  <p className="text-[10px] font-black text-blue-600 uppercase mb-4 tracking-tighter">
                    Search Preview
                  </p>

                  <h4 className="text-lg md:text-xl text-blue-800 dark:text-blue-400 font-medium hover:underline cursor-pointer truncate">
                    {formData.meta_title || formData.name || "Tour Page Title"}
                  </h4>

                  <p className="text-green-700 text-xs md:text-sm mt-1 truncate">
                    https://yoursite.com/tours/{formData.slug || "..."}
                  </p>

                  <p className="text-gray-600 dark:text-gray-400 text-xs md:text-sm mt-1 line-clamp-2">
                    {formData.meta_description ||
                      "Add a meta description to see how your tour appears in search results."}
                  </p>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>

      <ConfirmModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleDelete}
        title="Delete Tour Package"
        message="This will permanently remove the package and all its itineraries. Proceed?"
        confirmText="Yes, Delete"
      />
    </div>
  );
};

export default TourPackageForm;
