import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toursApi } from "../lib/api-client";
import { useToast } from "../contexts/ToastContext";
import {
  Layers,
  Plus,
  Hash,
  Calendar,
  Trash2,
  Edit3,
  ExternalLink,
  LayoutGrid,
  List,
  ChevronDown,
  ChevronUp,
  Info,
  Activity,
  Image as ImageIcon,
  Eye,
  EyeOff,
} from "lucide-react";

const TourCategoryList = () => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("grid"); // "grid" or "list"
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await toursApi.getAllCategories(false);
      setCategories(
        data?.sort((a, b) => a.display_order - b.display_order) || [],
      );
    } catch (error) {
      showToast("Error loading categories", "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete category? This may affect linked packages.")) {
      try {
        await toursApi.deleteCategory(id);
        showToast("Category removed", "success");
        loadCategories();
      } catch (error) {
        showToast("Error deleting category", "error");
      }
    }
  };

  // Get image URL with fallback
  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return null;

    // If it's a relative path, prepend with base URL
    if (imageUrl.startsWith("/uploads/")) {
      return `${import.meta.env.VITE_API_IMG_URL || ""}${imageUrl}`;
    }

    return imageUrl;
  };

  // Get fallback initials from name
  const getInitials = (name) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="w-full mx-auto p-4 md:p-6 space-y-6">
      {/* QUICK STATS BAR */}
      {!loading && categories.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            label="Total Categories"
            value={categories.length}
            color="blue"
          />
          <StatCard
            label="Active"
            value={categories.filter((c) => c.is_active).length}
            color="emerald"
          />
          <StatCard
            label="With Images"
            value={categories.filter((c) => c.image_url).length}
            color="amber"
          />
          <StatCard
            label="Next Order"
            value={Math.max(...categories.map((c) => c.display_order), 0) + 1}
            color="purple"
          />
        </div>
      )}

      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex p-3 bg-indigo-600 rounded-2xl text-white shadow-lg">
            <Layers size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              Tour Categories
            </h1>
            <p className="text-sm text-gray-500 font-medium">
              Organize your tours with images and descriptions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* VIEW SWITCHER */}
          <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl mr-2">
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-all ${viewMode === "list" ? "bg-white dark:bg-gray-700 shadow-sm text-indigo-600" : "text-gray-400"}`}
            >
              <List size={18} />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${viewMode === "grid" ? "bg-white dark:bg-gray-700 shadow-sm text-indigo-600" : "text-gray-400"}`}
            >
              <LayoutGrid size={18} />
            </button>
          </div>

          <Link
            to="/tour-categories/create"
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all active:scale-95 shadow-md"
          >
            <Plus size={20} />
            <span>New Category</span>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="py-24 flex flex-col items-center">
          <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-500 font-medium">
            Loading categories...
          </p>
        </div>
      ) : categories.length === 0 ? (
        <EmptyState />
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              : "space-y-3"
          }
        >
          {categories.map((cat) =>
            viewMode === "grid" ? (
              <CategoryGridCard
                key={cat.id}
                cat={cat}
                onDelete={handleDelete}
                getImageUrl={getImageUrl}
                getInitials={getInitials}
              />
            ) : (
              <CategoryListRow
                key={cat.id}
                cat={cat}
                onDelete={handleDelete}
                isExpanded={expandedId === cat.id}
                onExpand={() => toggleExpand(cat.id)}
                getImageUrl={getImageUrl}
                getInitials={getInitials}
              />
            ),
          )}
        </div>
      )}
    </div>
  );
};

/* --- LIST ROW COMPONENT (Expandable) --- */
const CategoryListRow = ({
  cat,
  onDelete,
  isExpanded,
  onExpand,
  getImageUrl,
  getInitials,
}) => {
  const imageUrl = getImageUrl(cat.image_url);

  return (
    <div
      className={`bg-white dark:bg-gray-800 border transition-all duration-200 ${isExpanded ? "border-indigo-300 ring-1 ring-indigo-100 dark:ring-indigo-900/30 rounded-2xl shadow-md" : "border-gray-100 dark:border-gray-700 rounded-xl hover:border-gray-300 shadow-sm"}`}
    >
      <div
        className="flex items-center justify-between p-4 cursor-pointer select-none"
        onClick={onExpand}
      >
        <div className="flex items-center gap-4">
          {/* Image/Icon Container */}
          <div className="relative">
            {imageUrl ? (
              <div className="w-14 h-14 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                <img
                  src={imageUrl}
                  alt={cat.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.parentElement.innerHTML = `
                      <div class="w-full h-full flex items-center justify-center bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 font-bold">
                        ${getInitials(cat.name)}
                      </div>
                    `;
                  }}
                />
              </div>
            ) : (
              <div className="w-14 h-14 flex items-center justify-center bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="text-center">
                  <Hash size={20} className="text-gray-400 mx-auto mb-1" />
                  <span className="text-xs font-black text-gray-500">
                    #{cat.display_order}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="font-bold text-gray-900 dark:text-white truncate">
                {cat.name}
              </h3>
              <span
                className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${cat.is_active ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-rose-50 text-rose-600 border border-rose-100"}`}
              >
                {cat.is_active ? <Eye size={10} /> : <EyeOff size={10} />}
                {cat.is_active ? "Active" : "Hidden"}
              </span>
            </div>
            <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight truncate">
              /{cat.slug}
            </p>
            {cat.description && (
              <p className="text-xs text-gray-500 truncate mt-1">
                {cat.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 text-gray-400 transition-transform duration-300">
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 pt-2 border-t border-gray-50 dark:border-gray-700 animate-in slide-in-from-top-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Image Preview & Details */}
            <div className="md:col-span-2">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Image Preview */}
                {imageUrl ? (
                  <div className="md:col-span-1">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                      <ImageIcon size={12} className="inline mr-1" /> Image
                      Preview
                    </p>
                    <div className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                      <img
                        src={imageUrl}
                        alt={cat.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = "none";
                          e.target.parentElement.innerHTML = `
                            <div class="w-full h-full flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 text-gray-400">
                              <ImageIcon size={24} />
                              <span class="text-xs mt-2 font-medium">Image not available</span>
                            </div>
                          `;
                        }}
                      />
                    </div>
                  </div>
                ) : null}

                {/* Description & Meta Info */}
                <div className={imageUrl ? "md:col-span-2" : "md:col-span-3"}>
                  <div className="space-y-4">
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                        <Info size={12} className="inline mr-1" /> Description
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-medium p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                        {cat.description ||
                          "No description provided for this category."}
                      </p>
                    </div>

                    {/* SEO Info */}
                    {(cat.meta_title || cat.meta_description) && (
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                          SEO Information
                        </p>
                        <div className="space-y-2">
                          {cat.meta_title && (
                            <p className="text-xs">
                              <span className="font-bold">Title:</span>{" "}
                              {cat.meta_title}
                            </p>
                          )}
                          {cat.meta_description && (
                            <p className="text-xs line-clamp-2">
                              <span className="font-bold">Description:</span>{" "}
                              {cat.meta_description}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Actions & Metadata */}
            <div className="flex flex-col justify-between items-end gap-4">
              <div className="w-full space-y-3">
                <div className="text-right">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                    Display Order
                  </p>
                  <div className="inline-flex items-center justify-center w-10 h-10 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 font-bold rounded-lg">
                    #{cat.display_order}
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                    Created On
                  </p>
                  <p className="text-xs font-bold text-gray-600 dark:text-gray-300">
                    {new Date(cat.created_at).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                    Last Updated
                  </p>
                  <p className="text-xs font-bold text-gray-600 dark:text-gray-300">
                    {new Date(cat.updated_at).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-gray-100 dark:border-gray-700 w-full justify-end">
                <Link
                  to={`/tour-categories/${cat.id}`}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-black hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-all border border-indigo-100 dark:border-indigo-800"
                >
                  <Edit3 size={14} /> EDIT
                </Link>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(cat.id);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-black hover:bg-rose-100 dark:hover:bg-rose-900/30 transition-all border border-rose-100 dark:border-rose-800"
                >
                  <Trash2 size={14} /> DELETE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* --- GRID CARD COMPONENT --- */
const CategoryGridCard = ({ cat, onDelete, getImageUrl, getInitials }) => {
  const imageUrl = getImageUrl(cat.image_url);

  return (
    <div className="group bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl p-5 hover:shadow-xl hover:border-indigo-200 dark:hover:border-indigo-800 transition-all duration-300">
      {/* Image Section */}
      <div className="relative aspect-video rounded-2xl overflow-hidden mb-4 border border-gray-200 dark:border-gray-700">
        {imageUrl ? (
          <>
            <img
              src={imageUrl}
              alt={cat.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-gray-800 dark:to-gray-900">
            <div className="text-4xl font-black text-indigo-600 dark:text-indigo-400 mb-2">
              {getInitials(cat.name)}
            </div>
            <div className="absolute top-3 right-3">
              <span
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-tight shadow-md ${cat.is_active ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"}`}
              >
                {cat.is_active ? "Active" : "Hidden"}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-black text-gray-900 dark:text-white truncate">
              {cat.name}
            </h3>
            <p className="text-xs font-bold text-indigo-500 tracking-wide uppercase truncate">
              /{cat.slug}
            </p>
          </div>
          <div className="flex items-center justify-center w-10 h-10 bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-400 font-bold rounded-xl text-sm ml-2">
            #{cat.display_order}
          </div>
        </div>

        <p className="text-sm text-gray-500 line-clamp-2 font-medium leading-relaxed min-h-[40px]">
          {cat.description || "No description provided."}
        </p>

        {/* Quick Stats */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
            {cat.meta_title ? "SEO Optimized" : "No SEO"}
          </div>
          <div className="text-xs text-gray-500">
            {new Date(cat.created_at).toLocaleDateString("en-IN", {
              month: "short",
              year: "numeric",
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
          <Link
            to={`/tour-categories/${cat.id}`}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black hover:bg-indigo-700 transition-all active:scale-95"
          >
            <Edit3 size={14} /> Edit
          </Link>
          <button
            onClick={() => onDelete(cat.id)}
            className="flex items-center gap-2 px-4 py-2 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-black hover:bg-rose-100 dark:hover:bg-rose-900/30 transition-all border border-rose-100 dark:border-rose-800"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

const EmptyState = () => (
  <div className="text-center py-20 bg-gray-50 dark:bg-gray-900/20 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-700">
    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center">
      <LayoutGrid size={40} className="text-gray-300" />
    </div>
    <h3 className="text-xl font-black text-gray-700 dark:text-gray-300 mb-2">
      No Categories Found
    </h3>
    <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
      Start organizing your tours by creating categories. Add images,
      descriptions, and optimize for SEO.
    </p>
    <Link
      to="/tour-categories/create"
      className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg"
    >
      <Plus size={18} />
      Create Your First Category
    </Link>
  </div>
);

const StatCard = ({ label, value, color }) => {
  const colors = {
    blue: "text-blue-600 bg-blue-50 dark:bg-blue-900/10",
    emerald: "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/10",
    amber: "text-amber-600 bg-amber-50 dark:bg-amber-900/10",
    purple: "text-purple-600 bg-purple-50 dark:bg-purple-900/10",
  };

  return (
    <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
      <p className="text-[10px] font-black uppercase text-gray-400 tracking-wider mb-1">
        {label}
      </p>
      <p className={`text-2xl font-black ${colors[color].split(" ")[0]}`}>
        {value}
      </p>
    </div>
  );
};

export default TourCategoryList;
