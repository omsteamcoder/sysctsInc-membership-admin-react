import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toursApi } from "../../lib/api-client";
import { useToast } from "../../contexts/ToastContext";
import TextInput from "../form/TextInput";
import NumberInput from "../form/NumberInput";
import TextArea from "../form/TextArea";
import ConfirmModal from "../ConfirmModal";

const TourCategoryForm = ({ categoryId, onSuccess }) => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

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

  const loadCategory = async () => {
    try {
      setLoading(true);
      // Note: You may need to add a getCategoryById endpoint
      const categories = await toursApi.getAllCategories(false);
      const category = categories.find((cat) => cat.id === categoryId);
      if (category) {
        setFormData(category);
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
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Generate slug if not provided
      const slug =
        formData.slug ||
        formData.name
          .toLowerCase()
          .replace(/ /g, "-")
          .replace(/[^\w-]/g, "");

      if (categoryId) {
        await toursApi.updateCategory(categoryId, { ...formData, slug });
        showToast("Category updated successfully!", "success");
      } else {
        await toursApi.createCategory({ ...formData, slug });
        showToast("Category created successfully!", "success");
      }

      if (onSuccess) {
        onSuccess();
      } else {
        navigate("/tour-categories");
      }
    } catch (error) {
      showToast(error.message || "Error saving category", "error");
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

  if (loading && categoryId) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
            {categoryId ? "Edit Tour Category" : "Create Tour Category"}
          </h1>
          {categoryId && (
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
              label="Category Name"
              name="name"
              value={formData.name}
              onChange={(value) => handleChange("name", value)}
              required
              placeholder="e.g., Temple Tours"
            />

            <TextInput
              label="Slug"
              name="slug"
              value={formData.slug}
              onChange={(value) => handleChange("slug", value)}
              placeholder="auto-generated-if-empty"
              helpText="Leave empty to auto-generate from name"
            />

            <TextInput
              label="Image URL"
              name="image_url"
              value={formData.image_url}
              onChange={(value) => handleChange("image_url", value)}
              placeholder="https://example.com/category-image.jpg"
            />

            <NumberInput
              label="Display Order"
              name="display_order"
              value={formData.display_order}
              onChange={(value) => handleChange("display_order", Number(value))}
              min={0}
              helpText="Lower numbers appear first"
            />
          </div>

          <TextArea
            label="Description"
            name="description"
            value={formData.description}
            onChange={(value) => handleChange("description", value)}
            rows={4}
            placeholder="Describe this category"
          />

          {/* SEO Section */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">SEO Settings</h3>
            <div className="space-y-4">
              <TextInput
                label="Meta Title"
                name="meta_title"
                value={formData.meta_title}
                onChange={(value) => handleChange("meta_title", value)}
                placeholder="Max 60 characters"
              />

              <TextArea
                label="Meta Description"
                name="meta_description"
                value={formData.meta_description}
                onChange={(value) => handleChange("meta_description", value)}
                rows={2}
                placeholder="Max 160 characters"
              />
            </div>
          </div>

          {/* Active Status */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="is_active"
              name="is_active"
              checked={formData.is_active}
              onChange={(e) => handleChange("is_active", e.target.checked)}
              className="rounded"
            />
            <label
              htmlFor="is_active"
              className="text-sm text-gray-700 dark:text-gray-300"
            >
              Category is active (visible to users)
            </label>
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={() => navigate("/tour-categories")}
              className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? "Saving..." : categoryId ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>

      <ConfirmModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleDelete}
        title="Delete Category"
        message="Are you sure you want to delete this category? This will not delete the tours in this category."
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  );
};

export default TourCategoryForm;
