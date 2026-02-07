import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toursApi } from "../../lib/api-client";
import { useToast } from "../../contexts/ToastContext";
import { uploadApi } from "../../lib/api-client";
import {
  ArrowLeft,
  Save,
  MapPin,
  Hotel,
  Utensils,
  Activity,
  Image as ImageIcon,
  Calendar,
  X,
} from "lucide-react";

import TextInput from "../form/TextInput";
import NumberInput from "../form/NumberInput";
import TextArea from "../form/TextArea";
import TourImageUpload from "../form/TourImageUpload";
import ArrayInput from "../form/ArrayInput";

const TourItineraryForm = ({ dayId: propDayId, onSuccess }) => {
  const { tourId, dayId: paramDayId } = useParams();
  const dayId = propDayId || paramDayId;
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(false);
  const [tour, setTour] = useState(null);
  const [existingImages, setExistingImages] = useState([]); // [{ url }]
  const [newImages, setNewImages] = useState([]); // File[]
  const [removedImages, setRemovedImages] = useState([]); // string[]
  const [formData, setFormData] = useState({
    day_number: 1,
    title: "",
    description: "",
    accommodation_type: "",
    meal_plan: "",
    activities: [],
    distance_covered: "",
    display_order: 0,
  });

  useEffect(() => {
    if (tourId) {
      loadTour();
    }
    if (dayId) {
      loadItineraryDay();
    }
  }, [tourId, dayId]);

  const loadTour = async () => {
    try {
      const data = await toursApi.getPackageById(tourId);
      setTour(data);
      if (!dayId) {
        setFormData((prev) => ({
          ...prev,
          day_number: (data.itinerary?.length || 0) + 1,
          display_order: (data.itinerary?.length || 0) + 1,
        }));
      }
    } catch (error) {
      showToast("Error loading tour", "error");
    }
  };

  const loadItineraryDay = async () => {
    try {
      setLoading(true);
      const itinerary = await toursApi.getTourItinerary(tourId);
      const day = itinerary.find((d) => d.id === parseInt(dayId));
      if (day) {
        setFormData({
          ...day,
          activities: day.activities || [],
        });

        setExistingImages(day.images || []);
        setRemovedImages([]);
        setNewImages([]);
      }
    } catch (error) {
      showToast("Error loading itinerary day", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let uploadedImages = [];

      if (newImages.length) {
        const res = await uploadApi.uploadTourItineraryImages({
          tourId: Number(tourId),
          dayNumber: Number(formData.day_number),
          files: newImages,
        });

        // 🔥 THIS IS THE FIX
        uploadedImages = res.flat();
      }

      const finalImages = [...existingImages, ...uploadedImages];

      console.log("FINAL IMAGES SENT 👉", finalImages);
      console.log("IS ARRAY 👉", Array.isArray(finalImages)); // should be true

      const payload = {
        ...formData,
        tour_package_id: Number(tourId),
        images: finalImages,
        removedImages,
      };

      if (dayId) {
        await toursApi.updateItineraryDay(dayId, payload);
      } else {
        await toursApi.createItineraryDay(payload);
      }

      onSuccess ? onSuccess() : navigate("/tour-packages");
    } catch (err) {
      showToast(err.message || "Error saving itinerary day", "error");
    } finally {
      setLoading(false);
    }
  };

  const removeExistingImage = (img) => {
    setExistingImages((prev) => prev.filter((i) => i.url !== img.url));
    setRemovedImages((prev) => [...prev, img.url]);
  };

  const removeNewImage = (index) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index));
  };

  if (loading && dayId && !formData.title) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 font-medium">Loading Itinerary...</p>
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
              onClick={() => navigate(`/tour-packages`)}
              className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="text-xl md:text-2xl font-black text-gray-900 dark:text-white truncate">
                {dayId ? `Edit Day ${formData.day_number}` : "Add New Day"}
              </h1>
              {tour && (
                <p className="text-xs text-gray-500 truncate">
                  Tour: {tour.name}
                </p>
              )}
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 md:px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-200 dark:shadow-none transition-all disabled:opacity-50"
          >
            <Save size={18} />
            <span className="hidden sm:inline">
              {loading ? "Saving..." : dayId ? "Update Day" : "Save Day"}
            </span>
            <span className="sm:hidden">{loading ? "..." : "Save"}</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* BASIC DAY INFO */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6">
          <div className="flex items-center gap-2 text-indigo-600 font-black uppercase text-[10px] tracking-widest">
            <Calendar size={16} /> Schedule & Heading
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <NumberInput
              label="Day Number"
              value={formData.day_number}
              onChange={(value) => handleChange("day_number", value)}
              min={1}
              max={tour?.duration_days || 30}
              required
            />
            <NumberInput
              label="Display Order"
              value={formData.display_order}
              onChange={(value) => handleChange("display_order", value)}
              min={0}
            />
          </div>

          <TextInput
            label="Day Title"
            value={formData.title}
            onChange={(value) => handleChange("title", value)}
            required
            placeholder="e.g., Arrival in Chennai & Temple Tour"
          />

          <TextArea
            label="Daily Activities Description"
            value={formData.description}
            onChange={(value) => handleChange("description", value)}
            rows={5}
            required
            placeholder="Detailed description of what travelers will experience today..."
          />
        </div>

        {/* LOGISTICS SECTION */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6">
          <div className="flex items-center gap-2 text-indigo-600 font-black uppercase text-[10px] tracking-widest">
            <Hotel size={16} /> Logistics & Comfort
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <TextInput
              label="Accommodation"
              value={formData.accommodation_type}
              onChange={(value) => handleChange("accommodation_type", value)}
              placeholder="e.g., Luxury Heritage Hotel"
            />
            <TextInput
              label="Meals Provided"
              value={formData.meal_plan}
              onChange={(value) => handleChange("meal_plan", value)}
              placeholder="e.g., Breakfast & Dinner"
            />
            <div className="md:col-span-2">
              <TextInput
                label="Travel Details"
                value={formData.distance_covered}
                onChange={(value) => handleChange("distance_covered", value)}
                placeholder="e.g., 150 km / 3.5 hours drive"
              />
            </div>
          </div>
        </div>

        {/* ACTIVITIES TAGS */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6">
          <div className="flex items-center gap-2 text-indigo-600 font-black uppercase text-[10px] tracking-widest">
            <Activity size={16} /> Highlighted Activities
          </div>

          <ArrayInput
            label="Key Activity Points"
            values={formData.activities}
            onChange={(newActivities) =>
              handleChange("activities", newActivities)
            }
            placeholder="Add an activity and press enter (e.g., Boating, Museum visit)"
          />
        </div>

        {/* IMAGES SECTION */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-indigo-600 font-black uppercase text-[10px] tracking-widest">
              <ImageIcon size={16} /> Day Gallery
            </div>
            <TourImageUpload
              multiple
              onFilesSelected={(files) => {
                setNewImages((prev) => [...prev, ...files]);
              }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {/* Existing images */}
            {existingImages.map((img) => (
              <div key={img.url} className="relative">
                <img
                  src={`${import.meta.env.VITE_API_IMG_URL}${img.url}`}
                  alt=""
                />
                <button onClick={() => removeExistingImage(img)}>
                  <X size={14} />
                </button>
              </div>
            ))}

            {/* New images (preview only) */}
            {newImages.map((file, index) => (
              <div key={file.url} className="relative">
                <img src={URL.createObjectURL(file)} alt="" />
                <button onClick={() => removeNewImage(index)}>
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
};

export default TourItineraryForm;
