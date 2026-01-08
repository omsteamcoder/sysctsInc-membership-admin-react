// components/admin/BlogList.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { blogsApi } from "../lib/api/blogs";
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
          <h1 className="text-2xl font-bold text-gray-100">Blog Management</h1>
          <p className="text-gray-400">Manage your blog posts and content</p>
        </div>
        <Link
          to="/addblogs"
          className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-900 transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Blog Post
        </Link>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search blogs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">
              Category
            </label>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="pl-10 w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm("");
                setCategoryFilter("");
              }}
              className="w-full bg-gray-700 text-gray-200 px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Blogs Grid */}
      <div className="grid gap-6">
        {filteredBlogs.length === 0 ? (
          <div className="text-center py-12 bg-gray-800 rounded-lg border border-gray-700">
            <p className="text-gray-400 text-lg">No blogs found</p>
            <p className="text-gray-500 mt-1">
              {blogs.length === 0
                ? "Get started by creating your first blog post"
                : "Try adjusting your search filters"}
            </p>
          </div>
        ) : (
          filteredBlogs.map((blog) => (
            <div
              key={blog.id}
              className="bg-gray-800 rounded-lg border border-gray-700 p-6 hover:border-green-500/50 transition-colors"
            >
              <div className="flex flex-col md:flex-row md:items-start gap-4">
                {blog.image && (
                  <img
                    src={`${IMG_URL}${blog.image}`}
                    alt={blog.title}
                    className="w-32 h-24 object-cover rounded-lg flex-shrink-0"
                  />
                )}

                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-100">
                      {blog.title}
                    </h3>
                    {blog.featured && (
                      <span className="bg-yellow-900/50 text-yellow-200 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Featured
                      </span>
                    )}
                  </div>

                  <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                    {blog.excerpt}
                  </p>

                  <div className="flex flex-wrap gap-2 text-xs text-gray-500 mb-4">
                    {blog.category && (
                      <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded">
                        {blog.category}
                      </span>
                    )}
                    {blog.author && (
                      <span className="text-gray-400">By {blog.author}</span>
                    )}
                    {blog.read_time && (
                      <span className="text-gray-400">
                        • {blog.read_time} read
                      </span>
                    )}
                    <span className="text-gray-400">
                      • {new Date(blog.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      to={`/edit-blog/${blog.slug}`}
                      className="flex items-center gap-1 text-green-400 hover:text-green-300 px-3 py-1 rounded border border-green-700 hover:bg-green-900/30 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      <span className="hidden sm:inline"> Edit</span>
                    </Link>

                    <button
                      onClick={() => handleDelete(blog.slug, blog.title)}
                      disabled={deleteLoading === blog.slug}
                      className="flex items-center gap-1 text-red-400 hover:text-red-300 px-3 py-1 rounded border border-red-700 hover:bg-red-900/30 transition-colors disabled:opacity-50"
                    >
                      {deleteLoading === blog.slug ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                      <span className="hidden sm:inline"> Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Stats */}
      <div className="mt-6 text-sm text-gray-400">
        Showing {filteredBlogs.length} of {blogs.length} blogs
        {categoryFilter && ` in "${categoryFilter}"`}
      </div>
    </div>
  );
}
