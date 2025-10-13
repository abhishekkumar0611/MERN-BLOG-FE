import React, { useState, useEffect } from "react";
import axios from "axios";
import PostCard from "../components/PostCard";

const Dashboard = ({ user }) => {
  const [activeTab, setActiveTab] = useState("");
  //const [post, setPost] = useState([]);
  const [posts, setPosts] = useState([]);
  const [formData, setFormData] = useState({
    categoryId: "",
    tagIds: [],
    title: "",
    content: "",
  });
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [editId, setEditId] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedTags, setSelectedTags] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 6;
  const [commentsMap, setCommentsMap] = useState({});

  const highlightMatch = (text, query) => {
    if (!query) return text;
    const regex = new RegExp(`(${query})`, "gi");
    return text.replace(regex, "<mark class='bg-yellow-300'>$1</mark>");
  };

  // Fetch categories and tags
  useEffect(() => {
    const fetchCategoriesAndTags = async () => {
      try {
        const [catRes, tagRes] = await Promise.all([
          axios.get("http://localhost:3000/api/categories", {
            withCredentials: true,
          }),
          axios.get("http://localhost:3000/api/tags", {
            withCredentials: true,
          }),
        ]);
        setCategories(catRes.data || []);
        setTags(tagRes.data || []);
      } catch (err) {
        console.error("Failed loading categories/tags:", err);
      }
    };
    fetchCategoriesAndTags();
  }, []);

  // Fetch user's posts (expects backend to populate comments)
  const fetchPosts = async (page = 1) => {
    setLoading(true);
    try {
      const res = await axios.get(
        `http://localhost:3000/api/posts/mine?page=${page}&limit=${limit}`,
        { withCredentials: true }
      );

      // support different response shapes
      const fetchPosts = res.data.posts || res.data || [];
      setPosts(fetchPosts);
      setCurrentPage(res.data.currentPage || page);
      setTotalPages(res.data.totalPages || 1);
      setError("");

      // Map comments for each post
      const map = {};
      fetchPosts.forEach((post) => {
        map[post._id] = post.comments || [];
      });
      setCommentsMap(map);
    } catch (err) {
      console.error("Error fetching user posts:", err);
      setError("Failed to load posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  // Form handlers
  const handleChange = (e) => {
    const { name, value, selectedOptions, multiple } = e.target;
    if (multiple) {
      const values = Array.from(selectedOptions).map((o) => o.value);
      setFormData((p) => ({ ...p, [name]: values }));
    } else {
      setFormData((p) => ({ ...p, [name]: value }));
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append("title", formData.title);
      data.append("content", formData.content);
      data.append("category", formData.categoryId);
      (formData.tagIds || []).forEach((tag) => data.append("tags", tag));
      if (image) data.append("media", image);

      const res = await axios.post("http://localhost:3000/api/posts", data, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      const newPost = res.data.data || res.data.post || res.data;
      setPosts((prev) => [newPost, ...prev]);
      setFormData({ categoryId: "", tagIds: [], title: "", content: "" });
      setImage(null);
      setActiveTab("list");
    } catch (err) {
      console.error("Create post failed:", err);
      alert("Failed to create post");
    }
  };

  const handleEditClick = (post) => {
    setFormData({
      title: post?.title || "",
      content: post?.content || "",
      categoryId: post?.category?._id || "",
      tagIds: Array.isArray(post?.tags) ? post.tags.map((t) => t._id) : [],
    });
    setPreviewUrl(post?.mediaUrl || "");
    setImage(null);
    setEditId(post._id);
    setShowModal(true);
  };

  const handleUpdatePost = async (e) => {
    e.preventDefault();
    if (!editId) return alert("No post selected for editing");

    if (!window.confirm("Do you want to update this post?")) return;

    try {
      const data = new FormData();
      data.append("title", formData.title);
      data.append("content", formData.content);
      data.append("category", formData.categoryId);
      (formData.tagIds || []).forEach((tag) => data.append("tags", tag));
      if (image) data.append("media", image);

      const res = await axios.put(
        `http://localhost:3000/api/posts/${editId}`,
        data,
        {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      const updatedPost = res.data.data || res.data.post || res.data;
      setPosts((prev) => prev.map((p) => (p._id === editId ? updatedPost : p)));

      // reset
      setFormData({ categoryId: "", tagIds: [], title: "", content: "" });
      setImage(null);
      setEditId(null);
      setShowModal(false);
    } catch (err) {
      console.error("Update failed:", err);
      alert("Failed to update post");
    }
  };

  const handleDeletePost = async (id) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      await axios.delete(`http://localhost:3000/api/posts/${id}`, {
        withCredentials: true,
      });
      setPosts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete post");
    }
  };

  // Likes: toggle and update local state (optimistic)
  const toggleLike = async (postId, isLiked) => {
    try {
      const endpoint = isLiked ? "unlike" : "like";
      await axios.put(
        `http://localhost:3000/api/posts/${postId}/${endpoint}`,
        {},
        { withCredentials: true }
      );

      setPosts((prev) =>
        prev.map(
          (p) => (p._1d === postId ? p : p) // avoid errors; below is correct update
        )
      );

      // play safe: update likes array correctly
      setPosts((prev) =>
        prev.map((p) => {
          if (p._id !== postId) return p;
          const existing = Array.isArray(p.likes) ? p.likes : [];
          return {
            ...p,
            likes: isLiked
              ? existing.filter((id) => id !== user._id)
              : [...existing, user._id],
          };
        })
      );
    } catch (err) {
      console.error("Error toggling like:", err);
    }
  };

  // Comments: add, update, delete — update posts state so UI refreshes
  const addComment = async (postId, content) => {
    try {
      const res = await axios.post(
        `http://localhost:3000/api/comments/${postId}`,
        { content },
        { withCredentials: true }
      );

      const newComment = res.data; // backend sends comment directly

      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? { ...p, comments: [...(p.comments || []), newComment] }
            : p
        )
      );
    } catch (err) {
      console.error("Error adding comment:", err.response?.data || err.message);
    }
  };

  const updateComment = async (postId, commentId, newContent) => {
    try {
      const res = await axios.put(
        `http://localhost:3000/api/comments/${commentId}`,
        { content: newContent },
        { withCredentials: true }
      );
      const updated = res.data.comment || res.data || null;
      if (!updated) return;

      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? {
                ...p,
                comments: p.comments.map((c) =>
                  c._id === commentId
                    ? { ...c, content: updated.content || updated }
                    : c
                ),
              }
            : p
        )
      );
    } catch (err) {
      console.error("Error updating comment:", err);
      throw err;
    }
  };

  const deleteComment = async (postId, commentId) => {
    try {
      await axios.delete(`http://localhost:3000/api/comments/${commentId}`, {
        withCredentials: true,
      });
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? {
                ...p,
                comments: (p.comments || []).filter((c) => c._id !== commentId),
              }
            : p
        )
      );
    } catch (err) {
      console.error("Error deleting comment:", err);
    }
  };

  // Filter posts locally (client-side)
  const filteredPosts = posts.filter((post) => {
    const q = (searchQuery || "").toLowerCase();
    const matchesSearch =
      post?.title?.toLowerCase().includes(q) ||
      post?.content?.toLowerCase().includes(q) ||
      post?.category?.name?.toLowerCase().includes(q) ||
      (Array.isArray(post?.tags) &&
        post.tags.some((t) => t?.name?.toLowerCase().includes(q)));

    const matchesCategory =
      !selectedCategory || post?.category?._id === selectedCategory;
    const matchesTags =
      !selectedTags.length ||
      (Array.isArray(post?.tags) &&
        selectedTags.every((tagId) => post.tags.some((t) => t._id === tagId)));

    return matchesSearch && matchesCategory && matchesTags;
  });

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">User Dashboard</h1>

      {/* Navigation */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveTab("list")}
          className={`px-4 py-2 rounded-md ${
            activeTab === "list" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
        >
          Post List
        </button>
        <button
          onClick={() => setActiveTab("create")}
          className={`px-4 py-2 rounded-md ${
            activeTab === "create" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
        >
          Create Post
        </button>
      </div>

      {/* Create Post */}
      {activeTab === "create" && (
        <form
          onSubmit={handleCreatePost}
          className="space-y-4 bg-white p-6 rounded shadow-md"
        >
          <h2 className="text-xl font-semibold">Create New Post</h2>

          <input
            type="file"
            accept="image/*,video/mp4"
            onChange={(e) => setImage(e.target.files[0])}
            className="w-full border p-2 rounded"
          />

          <input
            type="text"
            name="title"
            placeholder="Post Title"
            value={formData.title}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          />

          <textarea
            name="content"
            placeholder="Post Content"
            value={formData.content}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            rows="4"
            required
          />

          <select
            name="categoryId"
            value={formData.categoryId}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          >
            <option value="">Select Category</option>
            {Array.isArray(categories) &&
              categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
          </select>

          <select
            name="tagIds"
            multiple
            value={formData.tagIds}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          >
            {Array.isArray(tags) &&
              tags.map((tag) => (
                <option key={tag._1d} value={tag._id}>
                  {tag.name}
                </option>
              ))}
          </select>

          <button
            type="submit"
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            Create Post
          </button>
        </form>
      )}

      {/* Post List */}
      {activeTab === "list" && (
        <div className="bg-white p-6 rounded shadow-md">
          <h2 className="text-xl font-semibold mb-4">My Posts</h2>

          {/* Filters */}
          <div className="mb-4 space-y-2">
            <input
              type="text"
              placeholder="Search posts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border p-2 rounded"
            />

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full border p-2 rounded"
            >
              <option value="">All Categories</option>
              {Array.isArray(categories) &&
                categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
            </select>

            <select
              multiple
              value={selectedTags}
              onChange={(e) =>
                setSelectedTags(
                  Array.from(e.target.selectedOptions, (opt) => opt.value)
                )
              }
              className="w-full border p-2 rounded"
            >
              {Array.isArray(tags) &&
                tags.map((tag) => (
                  <option key={tag._id} value={tag._id}>
                    {tag.name}
                  </option>
                ))}
            </select>
          </div>

          {/* Posts grid */}
          {loading ? (
            <p>Loading...</p>
          ) : filteredPosts.length > 0 ? (
            <div className="grid grid-cols-3 gap-4">
              {filteredPosts.map((post) => (
                <PostCard
                  key={post._id}
                  post={{
                    ...post,
                    title: highlightMatch(post.title, searchQuery),
                    content: highlightMatch(post.content, searchQuery),
                  }}
                  user={user}
                  toggleLike={toggleLike}
                  addComment={addComment}
                  updateComment={updateComment}
                  deleteComment={deleteComment}
                  comments={commentsMap[post._id] || []}
                  showActions={true}
                  onPreview={(p) => {
                    setSelectedPost(p);
                    setShowModal(true);
                  }}
                  onEdit={(p) => handleEditClick(p)}
                  onDelete={(p) => handleDeletePost(p._id)}
                  isDashboard={true}
                />
              ))}
            </div>
          ) : (
            <p>No posts found.</p>
          )}
          <div className="flex justify-center gap-3 mt-4">
            <button
              className="px-3 py-1 bg-red-600 text-white rounded"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              Prev
            </button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <button
              className="px-3 py-1 bg-green-600 text-white rounded"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Modal (preview / edit) */}
      {showModal && (selectedPost || editId) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96 relative">
            <button
              onClick={() => {
                setShowModal(false);
                setSelectedPost(null);
                setEditId(null);
              }}
              className="absolute top-2 right-2 text-gray-600 hover:text-black"
            >
              ✕
            </button>

            {!editId ? (
              <>
                <h3 className="text-2xl font-bold mb-4">
                  {selectedPost.title}
                </h3>
                <p className="text-gray-700 whitespace-pre-line">
                  {selectedPost.content}
                </p>
                <p className="text-sm text-gray-500 mt-4">
                  Created: {new Date(selectedPost.createdAt).toLocaleString()}
                </p>
                <p>
                  <strong>Category:</strong>{" "}
                  {selectedPost.category?.name || "N/A"}
                </p>
                <p>
                  <strong>Tags:</strong>{" "}
                  {Array.isArray(selectedPost.tags)
                    ? selectedPost.tags.map((t) => t.name).join(", ")
                    : "N/A"}
                </p>
                {selectedPost.mediaUrl && (
                  <img
                    src={selectedPost.mediaUrl}
                    alt="Post"
                    className="w-32 h-32 object-cover rounded-md mt-3 border"
                  />
                )}
                <button
                  onClick={() => {
                    setEditId(selectedPost._id);
                    setFormData({
                      title: selectedPost.title,
                      content: selectedPost.content,
                      categoryId: selectedPost.category?._id || "",
                      tagIds: selectedPost.tags
                        ? selectedPost.tags.map((t) => t._id)
                        : [],
                    });
                    setPreviewUrl(selectedPost.mediaUrl || "");
                  }}
                  className="mt-4 bg-blue-500 text-white px-4 py-2 rounded"
                >
                  Edit Post
                </button>
              </>
            ) : (
              <form onSubmit={handleUpdatePost} className="space-y-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    setImage(file);
                    if (file) setPreviewUrl(URL.createObjectURL(file));
                  }}
                />
                {previewUrl && (
                  <div className="mt-2">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-32 h-32 object-cover rounded-md border"
                    />
                  </div>
                )}
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                  required
                />
                <textarea
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                  rows="4"
                  required
                />
                <select
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                  required
                >
                  <option value="">Select Category</option>
                  {Array.isArray(categories) &&
                    categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                </select>
                <select
                  name="tagIds"
                  multiple
                  value={formData.tagIds}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                >
                  {Array.isArray(tags) &&
                    tags.map((tag) => (
                      <option key={tag._id} value={tag._id}>
                        {tag.name}
                      </option>
                    ))}
                </select>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="bg-green-500 text-white px-4 py-2 rounded"
                  >
                    Update
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditId(null);
                    }}
                    className="bg-gray-400 text-white px-4 py-2 rounded"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
