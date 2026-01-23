// components/admin/BlogList.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { blogsApi } from "../lib/api-client";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  Search,
  Filter,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

export function BlogList() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(null);
  const IMG_URL = import.meta.env.VITE_API_IMG_URL;

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await blogsApi.getAll();

      // Handle different response structures
      let blogsData = [];

      if (Array.isArray(data)) {
        // If response is directly an array
        blogsData = data;
      } else if (data && Array.isArray(data.data)) {
        // If response has data property that's an array
        blogsData = data.data;
      } else if (data && Array.isArray(data.blogs)) {
        // If response has blogs property that's an array
        blogsData = data.blogs;
      } else if (data && typeof data === "object") {
        // If it's an object but we can't find array, try to convert to array
        blogsData = Object.values(data).filter(
          (item) => item && typeof item === "object" && item.id !== undefined
        );
      } else {
        console.warn("Unexpected API response format:", data);
        setError("Unexpected data format received from server");
        return;
      }
      blogsData.sort((a, b) => {
        const dateA = new Date(a.updated_at || a.created_at);
        const dateB = new Date(b.updated_at || b.created_at);
        return dateB - dateA;
      });
      setBlogs(blogsData);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || err.message || "Failed to load blogs";
      setError(errorMessage);
      console.error("Error fetching blogs:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (slug, title) => {
    if (
      !confirm(
        `Are you sure you want to delete "${title}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setDeleteLoading(slug);
      await blogsApi.delete(slug);
      // Ensure blogs is an array before filtering
      if (Array.isArray(blogs)) {
        setBlogs(blogs.filter((blog) => blog.slug !== slug));
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to delete blog";
      alert(errorMessage);
      console.error("Error deleting blog:", err);
    } finally {
      setDeleteLoading(null);
    }
  };

  // Safe filtering with array check
  const filteredBlogs = Array.isArray(blogs)
    ? blogs.filter((blog) => {
        const matchesSearch =
          blog?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          blog?.excerpt?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory =
          !categoryFilter || blog?.category === categoryFilter;
        return matchesSearch && matchesCategory;
      })
    : [];

  // Safe categories extraction
  const categories = Array.isArray(blogs)
    ? [...new Set(blogs.map((blog) => blog?.category).filter(Boolean))]
    : [];

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-300">Loading blogs...</span>
      </div>
    );
  }

  // Show error state if blogs is not an array
  if (!Array.isArray(blogs)) {
    return (
      <div className="p-6">
        <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-6">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-5 h-5" />
            <span className="font-semibold">Data Format Error</span>
          </div>
          <p>Unable to display blogs due to unexpected data format.</p>
          <button
            onClick={fetchBlogs}
            className="mt-3 bg-red-700 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors"
          >
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

return (
    <div className="mb-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Blog Management</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage your blog posts and content</p>
        </div>
        <Link
          to="/addblogs"
          className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors flex items-center gap-2 shadow-md active:scale-95"
        >
          <Plus className="w-4 h-4" />
          New Blog Post
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/50 border border-red-200 dark:border-red-700 text-red-600 dark:text-red-200 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Filters Section */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 mb-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search blogs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-teal-500 transition-all outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Category
            </label>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="pl-10 w-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-teal-500 transition-all outline-none appearance-none"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => { setSearchTerm(""); setCategoryFilter(""); }}
              className="w-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-4 py-2.5 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-all font-bold text-sm"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Blogs Grid */}
      <div className="grid gap-4">
        {filteredBlogs.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800">
            <p className="text-gray-400 text-lg font-medium">No blogs found</p>
          </div>
        ) : (
          filteredBlogs.map((blog) => (
            <div
              key={blog.id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 hover:shadow-lg hover:border-teal-500/30 transition-all group"
            >
              <div className="flex flex-col md:flex-row md:items-start gap-5">
                {blog.image && (
                  <div className="relative w-32 h-24 flex-shrink-0">
                    <img
                      src={`${IMG_URL}${blog.image}`}
                      alt={blog.title}
                      className="w-full h-full object-cover rounded-xl shadow-sm"
                    />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 truncate group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                      {blog.title}
                    </h3>
                    {blog.featured && (
                      <span className="bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 text-[10px] font-black uppercase px-2 py-1 rounded-lg flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Featured
                      </span>
                    )}
                  </div>

                  <p className="text-gray-500 dark:text-gray-400 text-sm mb-3 line-clamp-1">
                    {blog.excerpt}
                  </p>

                  <div className="flex flex-wrap gap-3 text-[11px] font-bold mb-4">
                    {blog.category && (
                      <span className="text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/20 px-2 py-0.5 rounded-md">
                        {blog.category}
                      </span>
                    )}
                    <span className="text-gray-400">• By {blog.author || 'Admin'}</span>
                    <span className="text-gray-400">• {new Date(blog.created_at).toLocaleDateString()}</span>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      to={`/edit-blog/${blog.slug}`}
                      className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 px-4 py-2 rounded-xl border border-indigo-100 dark:border-indigo-900/30 transition-all text-xs font-black uppercase tracking-widest"
                    >
                      <Edit className="w-3.5 h-3.5" /> Edit
                    </Link>

                    <button
                      onClick={() => handleDelete(blog.slug, blog.title)}
                      disabled={deleteLoading === blog.slug}
                      className="flex items-center gap-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 px-4 py-2 rounded-xl border border-rose-100 dark:border-rose-900/30 transition-all text-xs font-black uppercase tracking-widest disabled:opacity-50"
                    >
                      {deleteLoading === blog.slug ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-6 text-xs font-bold text-gray-400 uppercase tracking-widest">
        Showing {filteredBlogs.length} of {blogs.length} blogs
      </div>
    </div>
  );
}
