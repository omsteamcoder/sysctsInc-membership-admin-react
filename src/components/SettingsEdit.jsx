"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const SettingsEdit = () => {
  const [settings, setSettings] = useState({
    websiteName: "",
    contact: {
      phonePrimary: "",
      phoneSecondary: "",
      whatsappNumber: "",
      email: "",
    },
    address: {
      line1: "",
      line2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "",
      geo: {
        lat: null,
        lng: null,
      },
      plusCode: "",
      mapsUrl: "",
    },
    socials: {
      facebook: "",
      instagram: "",
      whatsapp: "",
      twitter: "",
      youtube: "",
      linkedin: "",
    },
    branding: {
      logoLight: "",
      logoDark: "",
      favicon: "",
      primaryColor: "#0d9488",
      secondaryColor: "#10b981",
    },
    businessHours: [
      { day: "Monday", open: "", close: "", closed: false },
      { day: "Tuesday", open: "", close: "", closed: false },
      { day: "Wednesday", open: "", close: "", closed: false },
      { day: "Thursday", open: "", close: "", closed: false },
      { day: "Friday", open: "", close: "", closed: false },
      { day: "Saturday", open: "", close: "", closed: false },
      { day: "Sunday", open: "", close: "", closed: false },
    ],
    hero: {
      heading: "",
      subheading: "",
      ctaText: "",
      ctaHref: "",
      backgroundImage: "",
    },
    seoDefaults: {
      metaTitle: "",
      metaDescription: "",
      keywords: [],
      ogImage: "",
      twitterHandle: "",
      enableJsonLd: true,
    },
    serviceAreas: [],
    languages: ["en"],
    analytics: {
      gtagId: "",
      gtmId: "",
      metaPixelId: "",
    },
  });
  const [newServiceArea, setNewServiceArea] = useState("");
  const [newLanguage, setNewLanguage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/settings`,{
  headers: {
    Authorization: `Bearer ${localStorage.getItem("admin_sysctsInc_token")}`
  }
});
      if (response.data.settings) {
        // Ensure all fields are present, even if not in the response
        const fetchedSettings = { ...settings, ...response.data.settings };
        
        // Ensure businessHours has all days
        const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
        const businessHours = days.map(day => {
          const existing = fetchedSettings.businessHours?.find(h => h.day === day);
          return existing || { day, open: "", close: "", closed: false };
        });
        
        setSettings({
          ...fetchedSettings,
          businessHours,
          serviceAreas: fetchedSettings.serviceAreas || [],
          languages: fetchedSettings.languages || ["en"]
        });
      }
    } catch (err) {
      console.error("Failed to fetch settings:", err);
      setError("Failed to load settings");
    }
  };

  const handleInputChange = (e, section, field, isNested = false, index = null) => {
    const { name, value, type, checked } = e.target;
    
    setSettings(prev => {
      const newSettings = { ...prev };
      
      if (isNested && index !== null) {
        // Handle array fields like businessHours
        newSettings[section] = [...prev[section]];
        newSettings[section][index] = {
          ...newSettings[section][index],
          [field]: type === "checkbox" ? checked : value
        };
      } else if (section && field) {
        // Handle nested objects
        newSettings[section] = {
          ...prev[section],
          [field]: type === "checkbox" ? checked : value
        };
      } else {
        // Handle top-level fields
        newSettings[name] = type === "checkbox" ? checked : value;
      }
      
      return newSettings;
    });
  };

  const addServiceArea = () => {
    if (newServiceArea.trim()) {
      setSettings(prev => ({
        ...prev,
        serviceAreas: [...prev.serviceAreas, newServiceArea.trim()]
      }));
      setNewServiceArea("");
    }
  };

  const removeServiceArea = (index) => {
    setSettings(prev => ({
      ...prev,
      serviceAreas: prev.serviceAreas.filter((_, i) => i !== index)
    }));
  };

  const addLanguage = () => {
    if (newLanguage.trim()) {
      setSettings(prev => ({
        ...prev,
        languages: [...prev.languages, newLanguage.trim()]
      }));
      setNewLanguage("");
    }
  };

  const removeLanguage = (index) => {
    setSettings(prev => ({
      ...prev,
      languages: prev.languages.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccess(false);

    try {
      await axios.put(`${API_BASE_URL}/api/settings`,settings, {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("admin_sysctsInc_token")}`
  }
});
      setIsSubmitting(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to update settings:", err);
      setError(err.response?.data?.message || "Failed to update settings");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto py-6 px-1">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          Website Settings
        </h1>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-lg flex items-center">
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-4 mb-6 rounded-lg flex items-center">
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          <p>Settings updated successfully!</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* General Settings */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden border border-gray-200 dark:border-gray-700">
          <div className="p-4 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
            <h2 className="text-lg font-semibold">General Settings</h2>
            <p className="text-sm text-blue-100">
              Basic information about your website
            </p>
          </div>

          <div className="p-6 space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Website Name <span className="text-indigo-500">*</span>
              </label>
              <input
                type="text"
                value={settings.websiteName}
                onChange={(e) => handleInputChange({ 
                target: { name: "websiteName", value: e.target.value } 
                })}

                className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Your Website Name"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Primary Phone
                </label>
                <input
                  type="text"
                  value={settings.contact.phonePrimary}
                  onChange={(e) => handleInputChange(e, "contact", "phonePrimary")}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="+1 (123) 456-7890"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Secondary Phone
                </label>
                <input
                  type="text"
                  value={settings.contact.phoneSecondary}
                  onChange={(e) => handleInputChange(e, "contact", "phoneSecondary")}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="+1 (123) 456-7890"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  value={settings.contact.whatsappNumber}
                  onChange={(e) => handleInputChange(e, "contact", "whatsappNumber")}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="+1234567890"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Email Address
                </label>
                <input
                  type="email"
                  value={settings.contact.email}
                  onChange={(e) => handleInputChange(e, "contact", "email")}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="contact@example.com"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Address Information */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden border border-gray-200 dark:border-gray-700">
          <div className="p-4 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
            <h2 className="text-lg font-semibold">Address Information</h2>
            <p className="text-sm text-blue-100">
              Your business location details
            </p>
          </div>

          <div className="p-6 space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Address Line 1
              </label>
              <input
                type="text"
                value={settings.address.line1}
                onChange={(e) => handleInputChange(e, "address", "line1")}
                className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Street address"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Address Line 2
              </label>
              <input
                type="text"
                value={settings.address.line2}
                onChange={(e) => handleInputChange(e, "address", "line2")}
                className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Apartment, suite, unit, etc."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  City
                </label>
                <input
                  type="text"
                  value={settings.address.city}
                  onChange={(e) => handleInputChange(e, "address", "city")}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="City"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  State
                </label>
                <input
                  type="text"
                  value={settings.address.state}
                  onChange={(e) => handleInputChange(e, "address", "state")}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="State"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Postal Code
                </label>
                <input
                  type="text"
                  value={settings.address.postalCode}
                  onChange={(e) => handleInputChange(e, "address", "postalCode")}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="ZIP/Postal code"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Country
                </label>
                <input
                  type="text"
                  value={settings.address.country}
                  onChange={(e) => handleInputChange(e, "address", "country")}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Country"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Plus Code
                </label>
                <input
                  type="text"
                  value={settings.address.plusCode}
                  onChange={(e) => handleInputChange(e, "address", "plusCode")}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Google Plus Code"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Google Maps URL
              </label>
              <input
                type="text"
                value={settings.address.mapsUrl}
                onChange={(e) => handleInputChange(e, "address", "mapsUrl")}
                className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="https://maps.google.com/..."
              />
            </div>
          </div>
        </div>

        {/* Social Media Links */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden border border-gray-200 dark:border-gray-700">
          <div className="p-4 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
            <h2 className="text-lg font-semibold">Social Media</h2>
            <p className="text-sm text-blue-100">
              Links to your social media profiles
            </p>
          </div>

          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Facebook URL
                </label>
                <input
                  type="url"
                  value={settings.socials.facebook}
                  onChange={(e) => handleInputChange(e, "socials", "facebook")}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://facebook.com/yourpage"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Instagram URL
                </label>
                <input
                  type="url"
                  value={settings.socials.instagram}
                  onChange={(e) => handleInputChange(e, "socials", "instagram")}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://instagram.com/yourprofile"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Twitter URL
                </label>
                <input
                  type="url"
                  value={settings.socials.twitter}
                  onChange={(e) => handleInputChange(e, "socials", "twitter")}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://twitter.com/yourprofile"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  LinkedIn URL
                </label>
                <input
                  type="url"
                  value={settings.socials.linkedin}
                  onChange={(e) => handleInputChange(e, "socials", "linkedin")}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://linkedin.com/company/yourcompany"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  YouTube URL
                </label>
                <input
                  type="url"
                  value={settings.socials.youtube}
                  onChange={(e) => handleInputChange(e, "socials", "youtube")}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://youtube.com/yourchannel"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  WhatsApp URL
                </label>
                <input
                  type="url"
                  value={settings.socials.whatsapp}
                  onChange={(e) => handleInputChange(e, "socials", "whatsapp")}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://wa.me/yournumber"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Business Hours */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden border border-gray-200 dark:border-gray-700">
          <div className="p-4 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
            <h2 className="text-lg font-semibold">Business Hours</h2>
            <p className="text-sm text-blue-100">
              Set your weekly operating hours
            </p>
          </div>

          <div className="p-6 space-y-4">
            {settings.businessHours.map((day, index) => (
              <div key={day.day} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    {day.day}
                  </label>
                </div>
                
                <div className="md:col-span-1 flex items-center">
                  <input
                    type="checkbox"
                    checked={day.closed}
                    onChange={(e) => handleInputChange(e, "businessHours", "closed", true, index)}
                    className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                  <label className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                    Closed
                  </label>
                </div>
                
                {!day.closed && (
                  <>
                    <div className="md:col-span-4">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Opening Time
                      </label>
                      <input
                        type="time"
                        value={day.open}
                        onChange={(e) => handleInputChange(e, "businessHours", "open", true, index)}
                        className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div className="md:col-span-4">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Closing Time
                      </label>
                      <input
                        type="time"
                        value={day.close}
                        onChange={(e) => handleInputChange(e, "businessHours", "close", true, index)}
                        className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Service Areas */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden border border-gray-200 dark:border-gray-700">
          <div className="p-4 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
            <h2 className="text-lg font-semibold">Service Areas</h2>
            <p className="text-sm text-blue-100">
              Locations where you provide services
            </p>
          </div>

          <div className=" space-y-4">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={newServiceArea}
                onChange={(e) => setNewServiceArea(e.target.value)}
                className="flex-1 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Add a service area"
              />
              <button
                type="button"
                onClick={addServiceArea}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Add
              </button>
            </div>

            {settings.serviceAreas.length > 0 && (
              <div className="mt-4">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Current Service Areas:
                </h3>
                <div className="flex flex-wrap gap-2">
                  {settings.serviceAreas.map((area, index) => (
                    <div
                      key={index}
                      className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full flex items-center"
                    >
                      <span>{area}</span>
                      <button
                        type="button"
                        onClick={() => removeServiceArea(index)}
                        className="ml-2 text-blue-600 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-100 focus:outline-none"
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* SEO Defaults */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden border border-gray-200 dark:border-gray-700">
        <div className="p-4 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
            <h2 className="text-lg font-semibold">SEO Defaults</h2>
            <p className="text-sm text-blue-100">Default metadata for pages without custom SEO</p>
        </div>
        <div className="p-6 space-y-4">
            <input
            type="text"
            placeholder="Default Meta Title"
            value={settings.seoDefaults.metaTitle}
            onChange={(e) => handleInputChange(e, "seoDefaults", "metaTitle")}
            className="w-full border rounded-lg px-3 py-2"
            />
            <textarea
            placeholder="Default Meta Description"
            value={settings.seoDefaults.metaDescription}
            onChange={(e) => handleInputChange(e, "seoDefaults", "metaDescription")}
            className="w-full border rounded-lg px-3 py-2"
            />
            <input
            type="text"
            placeholder="Keywords (comma separated)"
            value={settings.seoDefaults.keywords.join(", ")}
            onChange={(e) => {
                const keywords = e.target.value.split(",").map(k => k.trim());
                setSettings(prev => ({
                ...prev,
                seoDefaults: { ...prev.seoDefaults, keywords }
                }));
            }}
            className="w-full border rounded-lg px-3 py-2"
            />
            <input
            type="text"
            placeholder="Open Graph Image URL"
            value={settings.seoDefaults.ogImage}
            onChange={(e) => handleInputChange(e, "seoDefaults", "ogImage")}
            className="w-full border rounded-lg px-3 py-2"
            />
            <input
            type="text"
            placeholder="Twitter Handle"
            value={settings.seoDefaults.twitterHandle}
            onChange={(e) => handleInputChange(e, "seoDefaults", "twitterHandle")}
            className="w-full border rounded-lg px-3 py-2"
            />
            <label className="flex items-center space-x-2">
            <input
                type="checkbox"
                checked={settings.seoDefaults.enableJsonLd}
                onChange={(e) => handleInputChange(e, "seoDefaults", "enableJsonLd")}
            />
            <span>Enable JSON-LD structured data</span>
            </label>
        </div>
        </div>

        {/* Analytics */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden border border-gray-200 dark:border-gray-700">
        <div className="p-4 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
            <h2 className="text-lg font-semibold">Analytics</h2>
            <p className="text-sm text-blue-100">Tracking and integration IDs</p>
        </div>
        <div className="p-6 space-y-4">
            <input
            type="text"
            placeholder="Google Analytics Gtag ID"
            value={settings.analytics.gtagId}
            onChange={(e) => handleInputChange(e, "analytics", "gtagId")}
            className="w-full border rounded-lg px-3 py-2"
            />
            <input
            type="text"
            placeholder="Google Tag Manager ID"
            value={settings.analytics.gtmId}
            onChange={(e) => handleInputChange(e, "analytics", "gtmId")}
            className="w-full border rounded-lg px-3 py-2"
            />
            <input
            type="text"
            placeholder="Meta Pixel ID"
            value={settings.analytics.metaPixelId}
            onChange={(e) => handleInputChange(e, "analytics", "metaPixelId")}
            className="w-full border rounded-lg px-3 py-2"
            />
        </div>
        </div>


        {/* Submit Button */}
        <div className="flex justify-end space-x-4 pt-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsEdit;