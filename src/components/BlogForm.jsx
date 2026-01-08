import { TinyMCE } from "oms-custom-tinymce/react";
import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { blogsApi } from "../lib/api/blogs";
import {
  Save,
  ArrowLeft,
  Upload,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Smartphone,
  Monitor,
} from "lucide-react";
import slugify from "slugify";

export function BlogForm() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const editorRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [isMobileView, setIsMobileView] = useState(false);
  const IMG_URL = import.meta.env.VITE_API_IMG_URL;
  const [isSlugManual, setIsSlugManual] = useState(false);
  const [isMetaTitleManual, setIsMetaTitleManual] = useState(false);
  const [isMetaDescriptionManual, setIsMetaDescriptionManual] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    excerpt: "",
    author: "",
    date: new Date().toISOString().split("T")[0],
    readTime: "",
    category: "",
    content: "",
    metaTitle: "",
    metaDescription: "",
    metaKeywords: [],
    featured: false,
  });
  const isDarkMode = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const [editorTheme, setEditorTheme] = useState(
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
  );

  const [keywordInput, setKeywordInput] = useState("");

  // Mobile responsiveness
  useEffect(() => {
    const checkMobile = () => {
      setIsMobileView(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if (slug && slug !== "new") fetchBlog();
  }, [slug]);

  const toggleEditorTheme = () => {
    setEditorTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const fetchBlog = async () => {
    try {
      setLoading(true);
      const blog = await blogsApi.getBySlug(slug);

      setFormData({
        title: blog.title || "",
        slug: blog.slug || "",
        excerpt: blog.excerpt || "",
        author: blog.author || "",
        date: blog.date
          ? blog.date.split("T")[0]
          : new Date().toISOString().split("T")[0],
        readTime: blog.read_time || "",
        category: blog.category || "",
        content: blog.content || "",
        metaTitle: blog.meta_title || "",
        metaDescription: blog.meta_description || "",
        metaKeywords: blog.meta_keywords || [],
        featured: blog.featured || false,
      });
      setIsMetaTitleManual(!!blog.meta_title);
      setIsMetaDescriptionManual(!!blog.meta_description);

      if (blog.image) {
        const isAbsolute =
          blog.image.startsWith("http://") || blog.image.startsWith("https://");
        setImagePreview(isAbsolute ? blog.image : `${IMG_URL}${blog.image}`);
      }
    } catch (err) {
      setError("Failed to load blog");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };
      if (field === "title" && !isSlugManual) {
        newData.slug = slugify(value, {
          lower: true,
          strict: true,
          remove: /[*+~.()'"!:@]/g,
        });
      }
      // Auto-fill meta title unless user edited it manually
      if (field === "title" && !isMetaTitleManual) {
        newData.metaTitle = value;
      }

      // Auto-fill meta description from excerpt unless user edited it manually
      if (field === "excerpt" && !isMetaDescriptionManual) {
        newData.metaDescription = value;
      }
      return newData;
    });
  };

  const handleSlugChange = (value) => {
    setIsSlugManual(true);
    setFormData((prev) => ({ ...prev, slug: value }));
  };

  const handleEditorChange = (content) => {
    setFormData((prev) => ({ ...prev, content }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("Please select a valid image file.");
        return;
      }

      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview("");
    setFormData((prev) => ({ ...prev, image: "" }));
  };

  const addKeyword = () => {
    if (!keywordInput.trim()) return;
    const newKeyword = keywordInput.trim();
    if (!formData.metaKeywords.includes(newKeyword)) {
      setFormData((prev) => ({
        ...prev,
        metaKeywords: [...prev.metaKeywords, newKeyword],
      }));
    }
    setKeywordInput("");
  };

  const removeKeyword = (keywordToRemove) => {
    setFormData((prev) => ({
      ...prev,
      metaKeywords: prev.metaKeywords.filter((k) => k !== keywordToRemove),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (!formData.title.trim()) {
        throw new Error("Title is required");
      }
      if (!formData.content.trim()) {
        throw new Error("Content is required");
      }

      if (slug && slug !== "new") {
        await blogsApi.update(slug, formData, imageFile);
        setSuccess("Blog updated successfully!");
        setTimeout(() => navigate("/manage-blogs"), 2000);
      } else {
        await blogsApi.create(formData, imageFile);
        setSuccess("Blog created successfully!");
        setTimeout(() => navigate("/manage-blogs"), 2000);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to save blog"
      );
      console.error("Error saving blog:", err);
    } finally {
      setSaving(false);
    }
  };

  const clearEditor = () => {
    setFormData((prev) => ({ ...prev, content: "" }));
  };

  // const toggleMobileView = () => {
  //   setIsMobileView(!isMobileView);
  // };
  // const getEditorConfig = () => {
  //   return {
  //     // Theme now controlled by the toggle button
  //     uiTheme: editorTheme,

  //     height: isMobileView ? 300 : 500,
  //     menubar: !isMobileView,
  //     resize: true,

  //     content_style: `
  //     body {
  //       background-color: ${editorTheme === "dark" ? "#1f2937" : "white"};
  //       color: ${editorTheme === "dark" ? "#f9fafb" : "#111"};
  //       font-family: system-ui, -apple-system, sans-serif;
  //       font-size: 14px;
  //       line-height: 1.6;
  //     }
  //   `,

  //     plugins: [
  //       "advlist",
  //       "autolink",
  //       "lists",
  //       "link",
  //       "image",
  //       "charmap",
  //       "preview",
  //       "anchor",
  //       "searchreplace",
  //       "visualblocks",
  //       "code",
  //       "fullscreen",
  //       "insertdatetime",
  //       "media",
  //       "table",
  //       "help",
  //       "wordcount",
  //       "emoticons",
  //       "codesample",
  //       "quickbars",
  //       "autoresize",
  //       "autosave",
  //     ],

  //     toolbar: isMobileView
  //       ? "undo redo | bold italic | bullist numlist | link image | preview fullscreen"
  //       : "undo redo | blocks | fontselect fontsizeselect styleselect | " +
  //         "bold italic underline forecolor backcolor | " +
  //         "alignleft aligncenter alignright alignjustify | " +
  //         "bullist numlist outdent indent | " +
  //         "image media link codesample table emoticons | " +
  //         "removeformat | preview fullscreen help",

  //     mobile: {
  //       toolbar: ["undo", "redo", "bold", "italic", "styleselect"],
  //     },

  //     images_upload_handler: async (blobInfo) =>
  //       new Promise((resolve) => {
  //         resolve(URL.createObjectURL(blobInfo.blob()));
  //       }),

  //     paste_data_images: true,
  //     relative_urls: false,
  //     convert_urls: true,
  //   };
  // };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-600">Loading blog...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/manage-blogs")}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            title="Back to blogs"
          >
            <ArrowLeft className="w-5 h-5 text-gray-300" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-100">
              {slug && slug !== "new"
                ? "Edit Blog Post"
                : "Create New Blog Post"}
            </h1>
            <p className="text-gray-400">
              {slug && slug !== "new"
                ? "Update your blog post content"
                : "Write and publish a new blog post"}
            </p>
          </div>
        </div>

        {/* Editor Actions */}
        <div className="flex gap-2">
          {/* <button
            type="button"
            onClick={toggleMobileView}
            className="px-3 py-2 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-2 text-sm"
            title={
              isMobileView ? "Switch to desktop view" : "Switch to mobile view"
            }
          >
            {isMobileView ? (
              <Monitor className="w-4 h-4" />
            ) : (
              <Smartphone className="w-4 h-4" />
            )}
            {isMobileView ? "Desktop" : "Mobile"}
          </button> */}
          <button
            type="button"
            onClick={clearEditor}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
          >
            Clear Content
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-900/50 border border-green-700 text-green-200 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-100 mb-4">
            Basic Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Title *
              </label>
              <input
                required
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="Enter blog title"
                className="w-full border border-gray-600 bg-gray-700 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Slug
              </label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                placeholder="blog-post-url"
                className="w-full border border-gray-600 bg-gray-700 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Author
              </label>
              <input
                type="text"
                value={formData.author}
                onChange={(e) => handleInputChange("author", e.target.value)}
                className="w-full border border-gray-600 bg-gray-700 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Author name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Category
              </label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => handleInputChange("category", e.target.value)}
                className="w-full border border-gray-600 bg-gray-700 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="e.g., Technology, Education"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => handleInputChange("date", e.target.value)}
                className="w-full border border-gray-600 bg-gray-700 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Read Time
              </label>
              <input
                type="text"
                value={formData.readTime}
                onChange={(e) => handleInputChange("readTime", e.target.value)}
                className="w-full border border-gray-600 bg-gray-700 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="e.g., 5 min read"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-200 mb-1">
              Excerpt
            </label>
            <textarea
              value={formData.excerpt}
              onChange={(e) => handleInputChange("excerpt", e.target.value)}
              rows={3}
              className="w-full border border-gray-600 bg-gray-700 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              placeholder="Brief description of the blog post"
            />
          </div>

          <div className="mt-4 flex items-center gap-2">
            <input
              type="checkbox"
              id="featured"
              checked={formData.featured}
              onChange={(e) => handleInputChange("featured", e.target.checked)}
              className="rounded border-gray-600 bg-gray-700 text-green-600 focus:ring-green-500"
            />
            <label
              htmlFor="featured"
              className="text-sm font-medium text-gray-200"
            >
              Mark as featured post
            </label>
          </div>
        </div>

        {/* Featured Image */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-100 mb-4">
            Featured Image
          </h2>

          <div className="flex flex-col md:flex-row gap-6">
            {imagePreview && (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-64 h-48 object-cover rounded-lg border border-gray-600"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
                  title="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Upload Image
              </label>
              <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center hover:border-gray-500 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="cursor-pointer flex flex-col items-center gap-2"
                >
                  <Upload className="w-8 h-8 text-gray-400" />
                  <span className="text-sm text-gray-400">
                    Click to upload or drag and drop
                  </span>
                  <span className="text-xs text-gray-500">
                    PNG, JPG, GIF up to 10MB
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* TinyMCE Editor */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
          <div className="flex items-center justify-between p-6 pb-4">
            <h2 className="text-lg font-semibold text-gray-100">
              Content {isMobileView && "(Mobile View)"}
            </h2>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <div
                className={`w-2 h-2 rounded-full ${
                  isMobileView ? "bg-green-500" : "bg-blue-500"
                }`}
              ></div>
              {isMobileView ? "Mobile Optimized" : "Desktop View"}
            </div>
            {/* <button
              type="button"
              onClick={toggleEditorTheme}
              className="px-3 py-2 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-2 text-sm"
            >
              {editorTheme === "dark" ? "Light Mode" : "Dark Mode"}
            </button> */}
          </div>
          <div className="border-t border-gray-700">
            <TinyMCE
              value={formData.content}
              onEditorChange={handleEditorChange}
              themeSwitch
              init={{
                paste_data_images: false, // prevent base64 paste
                automatic_uploads: true,

                images_upload_handler: async (blobInfo) => {
                  const fd = new FormData();
                  fd.append("file", blobInfo.blob());

                  const res = await fetch(
                    `${import.meta.env.VITE_API_BASE_URL}/upload/document`,
                    {
                      method: "POST",
                      headers: {
                        Authorization: `Bearer ${
                          localStorage.getItem("admin_acf_token") || ""
                        }`,
                      },
                      body: fd,
                    }
                  );

                  if (!res.ok) throw new Error("Upload failed");

                  const data = await res.json();

                  return data.url.startsWith("http")
                    ? data.url
                    : `${import.meta.env.VITE_API_IMG_URL}${data.url}`;
                },
              }}
            />
          </div>
        </div>

        {/* SEO Settings */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-100 mb-4">
            SEO Settings
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Meta Title
              </label>
              <input
                type="text"
                value={formData.metaTitle}
                onChange={(e) => {
                  setIsMetaTitleManual(true);
                  handleInputChange("metaTitle", e.target.value);
                }}
                className="w-full border border-gray-600 bg-gray-700 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="SEO title for search engines"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Meta Description
              </label>
              <textarea
                value={formData.metaDescription}
                onChange={(e) => {
                  setIsMetaDescriptionManual(true);
                  handleInputChange("metaDescription", e.target.value);
                }}
                rows={3}
                className="w-full border border-gray-600 bg-gray-700 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="SEO description for search engines"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Meta Keywords
              </label>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyPress={(e) =>
                      e.key === "Enter" && (e.preventDefault(), addKeyword())
                    }
                    className="flex-1 border border-gray-600 bg-gray-700 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Add keyword and press Enter"
                  />
                  <button
                    type="button"
                    onClick={addKeyword}
                    className="bg-green-700 text-gray-200 px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
                  >
                    Add
                  </button>
                </div>

                {formData.metaKeywords.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.metaKeywords.map((keyword, index) => (
                      <span
                        key={index}
                        className="bg-green-800 text-green-100 px-3 py-1 rounded-full text-sm flex items-center gap-1"
                      >
                        {keyword}
                        <button
                          type="button"
                          onClick={() => removeKeyword(keyword)}
                          className="hover:text-green-300 transition-colors"
                          title="Remove keyword"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate("/manage-blogs")}
            className="px-6 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving
              ? "Saving..."
              : slug && slug !== "new"
              ? "Update Blog"
              : "Create Blog"}
          </button>
        </div>
      </form>
    </div>
  );
}
