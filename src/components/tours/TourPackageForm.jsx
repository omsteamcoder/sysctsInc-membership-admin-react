import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toursApi } from '../../lib/api-client';
import { useToast } from '../../contexts/ToastContext';
import TextInput from '../form/TextInput';
import NumberInput from '../form/NumberInput';
import Select from '../form/Select';
import TextArea from '../form/TextArea';
import ConfirmModal from '../ConfirmModal';
import TourImageUpload from '../form/TourImageUpload';

const TourPackageForm = ({ tourId, onSuccess }) => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    category_id: '',
    short_description: '',
    detailed_description: '',
    duration_days: 1,
    duration_nights: 0,
    difficulty_level: 'Easy',
    min_participants: 1,
    max_participants: '',
    base_price: 0,
    discounted_price: '',
    is_discount_active: false,
    commission_percentage: 0,
    includes: ['Accommodation', 'Meals', 'Transport'],
    excludes: ['Personal Expenses', 'Travel Insurance'],
    highlights: [],
    itinerary: [],
    main_image: '',
    gallery: [],
    destination_ids: [],
    is_active: true,
    is_featured: false,
    is_best_seller: false,
    meta_title: '',
    meta_description: '',
    meta_keywords: []
  });

  const difficultyOptions = [
    { value: 'Easy', label: 'Easy' },
    { value: 'Moderate', label: 'Moderate' },
    { value: 'Difficult', label: 'Difficult' }
  ];

  useEffect(() => {
    loadCategories();
    loadDestinations();
    if (tourId) {
      loadTourPackage();
    }
  }, [tourId]);

  const loadCategories = async () => {
    try {
      const data = await toursApi.getAllCategories(false);
      setCategories(data.map(cat => ({ value: cat.id, label: cat.name })));
    } catch (error) {
      showToast('Error loading categories', 'error');
    }
  };

  const loadDestinations = async () => {
    try {
      const data = await toursApi.getAllDestinations({ is_active: true });
      setDestinations(data.map(dest => ({ value: dest.id, label: dest.name })));
    } catch (error) {
      showToast('Error loading destinations', 'error');
    }
  };

  const loadTourPackage = async () => {
    try {
      setLoading(true);
      const tour = await toursApi.getPackageById(tourId);
      setFormData({
        ...tour,
        destination_ids: tour.destinations?.map(d => d.id) || []
      });
    } catch (error) {
      showToast('Error loading tour package', 'error');
      navigate('/tours');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleArrayChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value.split(',').map(item => item.trim()).filter(item => item)
    }));
  };

  const handleMultiSelect = (field, selectedOptions) => {
    setFormData(prev => ({
      ...prev,
      [field]: selectedOptions.map(opt => opt.value)
    }));
  };

  const handleImageUpload = (url, type = 'main_image') => {
    setFormData(prev => ({
      ...prev,
      [type]: url
    }));
  };

  const handleGalleryUpdate = (gallery) => {
    setFormData(prev => ({
      ...prev,
      gallery
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Generate slug if not provided
      const slug = formData.slug || formData.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]/g, '');

      const payload = {
        ...formData,
        slug,
        includes: formData.includes || [],
        excludes: formData.excludes || [],
        highlights: formData.highlights || [],
        itinerary: formData.itinerary || [],
        gallery: formData.gallery || [],
        meta_keywords: formData.meta_keywords || []
      };

      if (tourId) {
        await toursApi.updatePackage(tourId, payload);
        showToast('Tour package updated successfully!', 'success');
      } else {
        await toursApi.createPackage(payload);
        showToast('Tour package created successfully!', 'success');
      }

      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/tours');
      }
    } catch (error) {
      showToast(error.message || 'Error saving tour package', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await toursApi.deletePackage(tourId);
      showToast('Tour package deleted successfully!', 'success');
      navigate('/tours');
    } catch (error) {
      showToast(error.message || 'Error deleting tour package', 'error');
    }
    setShowModal(false);
  };

  if (loading && tourId) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
            {tourId ? 'Edit Tour Package' : 'Create New Tour Package'}
          </h1>
          {tourId && (
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Delete
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <TextInput
              label="Tour Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="e.g., Tamil Nadu Temple Tour"
            />

            <TextInput
              label="Slug"
              name="slug"
              value={formData.slug}
              onChange={handleChange}
              placeholder="auto-generated-if-empty"
              helpText="Leave empty to auto-generate from name"
            />

            <Select
              label="Category"
              name="category_id"
              value={formData.category_id}
              onChange={handleChange}
              options={categories}
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Destinations
              </label>
              <select
                multiple
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                value={formData.destination_ids}
                onChange={(e) => {
                  const selected = Array.from(e.target.selectedOptions, option => parseInt(option.value));
                  setFormData(prev => ({ ...prev, destination_ids: selected }));
                }}
                size="4"
              >
                {destinations.map(dest => (
                  <option key={dest.value} value={dest.value}>
                    {dest.label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Hold Ctrl/Cmd to select multiple destinations
              </p>
            </div>

            <NumberInput
              label="Duration (Days)"
              name="duration_days"
              value={formData.duration_days}
              onChange={handleChange}
              min={1}
              required
            />

            <NumberInput
              label="Duration (Nights)"
              name="duration_nights"
              value={formData.duration_nights}
              onChange={handleChange}
              min={0}
              required
            />

            <Select
              label="Difficulty Level"
              name="difficulty_level"
              value={formData.difficulty_level}
              onChange={handleChange}
              options={difficultyOptions}
            />

            <NumberInput
              label="Minimum Participants"
              name="min_participants"
              value={formData.min_participants}
              onChange={handleChange}
              min={1}
            />

            <NumberInput
              label="Maximum Participants"
              name="max_participants"
              value={formData.max_participants}
              onChange={handleChange}
              min={1}
            />

            <NumberInput
              label="Base Price (₹)"
              name="base_price"
              value={formData.base_price}
              onChange={handleChange}
              min={0}
              step="0.01"
              required
            />

            <NumberInput
              label="Discounted Price (₹)"
              name="discounted_price"
              value={formData.discounted_price}
              onChange={handleChange}
              min={0}
              step="0.01"
            />

            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  name="is_discount_active"
                  checked={formData.is_discount_active}
                  onChange={handleChange}
                  className="rounded"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Discount Active</span>
              </label>

              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleChange}
                  className="rounded"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Active</span>
              </label>

              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  name="is_featured"
                  checked={formData.is_featured}
                  onChange={handleChange}
                  className="rounded"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Featured</span>
              </label>
            </div>
          </div>

          <TextArea
            label="Short Description"
            name="short_description"
            value={formData.short_description}
            onChange={handleChange}
            rows={3}
            placeholder="Brief description for listings"
          />

          <TextArea
            label="Detailed Description"
            name="detailed_description"
            value={formData.detailed_description}
            onChange={handleChange}
            rows={6}
            placeholder="Complete tour description"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <TextInput
                label="What's Included (comma-separated)"
                name="includes"
                value={formData.includes.join(', ')}
                onChange={(e) => handleArrayChange('includes', e.target.value)}
                placeholder="Accommodation, Meals, Transport"
              />
            </div>

            <div>
              <TextInput
                label="What's Excluded (comma-separated)"
                name="excludes"
                value={formData.excludes.join(', ')}
                onChange={(e) => handleArrayChange('excludes', e.target.value)}
                placeholder="Personal Expenses, Travel Insurance"
              />
            </div>

            <div>
              <TextInput
                label="Highlights (comma-separated)"
                name="highlights"
                value={formData.highlights.join(', ')}
                onChange={(e) => handleArrayChange('highlights', e.target.value)}
                placeholder="Temple Visit, Cultural Experience, Local Cuisine"
              />
            </div>

            <NumberInput
              label="Commission Percentage"
              name="commission_percentage"
              value={formData.commission_percentage}
              onChange={handleChange}
              min={0}
              max={100}
              step="0.01"
            />
          </div>

          {/* Image Upload Section */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">Images</h3>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Main Image URL
              </label>
              <div className="flex space-x-4">
                <TextInput
                  name="main_image"
                  value={formData.main_image}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                  className="flex-1"
                />
                <TourImageUpload
                  onUploadComplete={(url) => handleImageUpload(url, 'main_image')}
                  label="Upload"
                />
              </div>
              {formData.main_image && (
                <div className="mt-2">
                  <img
                    src={formData.main_image}
                    alt="Main preview"
                    className="h-32 w-auto rounded-lg"
                  />
                </div>
              )}
            </div>

            <TourImageUpload
              onUploadComplete={(url) => {
                setFormData(prev => ({
                  ...prev,
                  gallery: [...prev.gallery, url]
                }));
              }}
              label="Add to Gallery"
              multiple
            />

            {formData.gallery.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-medium mb-2">Gallery ({formData.gallery.length} images)</h4>
                <div className="flex flex-wrap gap-2">
                  {formData.gallery.map((url, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={url}
                        alt={`Gallery ${index + 1}`}
                        className="h-20 w-32 object-cover rounded"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newGallery = formData.gallery.filter((_, i) => i !== index);
                          handleGalleryUpdate(newGallery);
                        }}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 opacity-0 group-hover:opacity-100 transition"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* SEO Section */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">SEO Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TextInput
                label="Meta Title"
                name="meta_title"
                value={formData.meta_title}
                onChange={handleChange}
                placeholder="Max 60 characters"
              />

              <TextInput
                label="Meta Keywords (comma-separated)"
                name="meta_keywords"
                value={formData.meta_keywords.join(', ')}
                onChange={(e) => handleArrayChange('meta_keywords', e.target.value)}
                placeholder="temple tour, tamil nadu, pilgrimage"
              />
            </div>

            <TextArea
              label="Meta Description"
              name="meta_description"
              value={formData.meta_description}
              onChange={handleChange}
              rows={2}
              placeholder="Max 160 characters"
            />
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={() => navigate('/tours')}
              className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? 'Saving...' : (tourId ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </div>

      <ConfirmModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleDelete}
        title="Delete Tour Package"
        message="Are you sure you want to delete this tour package? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  );
};

export default TourPackageForm;