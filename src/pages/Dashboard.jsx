import { useState, useEffect } from "react";
import axios from "axios";
//import PostCard from "../components/PostCard";
import _ from 'lodash-es';




const Dashboard = ( { user }) => {
  
  const [activeTab, setActiveTab] = useState(null);
  const [posts, setPosts] = useState([]);
  const [post, setPost ] = useState([]);
  //const [ user, setUser ] = useState(null);
  const [formData, setFormData] = useState({
    categoryId: "",
    tagIds: [],
    title: "",
    content: "",
  });
  const [image, setImage ] = useState(null);
  const [previewUrl, setPreviewUrl ] = useState(null);
  const [editId, setEditId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingPost, setEditingPost ] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery ] = useState('');
  const [selectedCategory, setSelectedCategory ] = useState('');
  const [selectedTags, setSelectedTags ] = useState('');
  const [currentPage, setCurrentPage ] = useState(1);
  const [totalPages, setTotalPages ] = useState(1);
  const limit = 6;
  const [commentInputs, setCommentInputs ] = useState({})
  


  const highlightText = (text, query) => {
  if (!query) return text; // if search is empty, return plain text

  const regex = new RegExp(`(${query})`, "gi"); // match query, case-insensitive
  const parts = text.split(regex);

  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark key={i} className="bg-transparent underline text-red-800">
        {part}
      </mark>
    ) : (
      part
    )
  );
};
/* const groupedPosts = _.groupBy(posts, (post) => post.author?.userName || "Unknown");

 return (
  <div>
    {Object.keys(groupedPosts).map((userName) => (
      <div key={userName} className="mb-6">
        <h2 className="text-xl font-bold mb-2">{userName}’s Posts</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {groupedPosts[userName].map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      </div>
    ))}
  </div>
);  */


  // Fetch categories and tags
  useEffect(() => {
    const fetchCategoriesAndTags = async () => {
      try {
        const catRes = await axios.get(`http://localhost:3000/api/categories`,  { withCredentials: true});
        const tagRes = await axios.get(`http://localhost:3000/api/tags`, { withCredentials: true});
        setCategories(catRes.data || []);
        setTags(tagRes.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCategoriesAndTags();
  }, []);

  


// Fetch Posts
const fetchPosts = async (page = 1) => {
  setLoading(true);
  try {
    const res = await axios.get(
      `http://localhost:3000/api/posts/mine?page=${page}&limit=${limit}`,
      { withCredentials: true }
    );

    setPosts(res.data.posts);
    setCurrentPage(res.data.currentPage);
    setTotalPages(res.data.totalPages);
    setError("");
  } catch (err) {
    console.error("Error fetching user posts:", err);
    setError("Failed to load posts");
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchPosts(currentPage);
}, [currentPage]);




  // Handle input and select changes
const handleChange = (e) => {
  const { name, value, multiple, selectedOptions } = e.target;

  if (multiple) {
    // For <select multiple> inputs (tags)
    const values = Array.from(selectedOptions).map((opt) => opt.value);
    setFormData((prev) => ({ ...prev, [name]: values }));
  } else {
    // For regular inputs (title, content, category)
    setFormData((prev) => ({ ...prev, [name]: value }));
  }
};


//  Edit Click Handler
const handleEditClick = (post) => {
  setFormData({
    title: post?.title || "",
    content: post?.content || "",
    categoryId: post?.category?._id || "",
    tagIds: Array.isArray(post?.tags) ? post.tags.map((tag) => tag._id) : [],
  });

  // Use backend field name (mediaUrl)
  setPreviewUrl(post?.mediaUrl || "");
  setImage(null);

  // Store the id separately for update
  setEditId(post?._id);

  // Track editing mode
  setIsEditing(true);

  // Open modal (if using modal for editing)
  setShowModal(true);
};

//  Filtering Logic
const filteredPost = posts.filter((post) => {
  const search = searchQuery.toLowerCase();

  const matchesSearch =
    post?.title?.toLowerCase().includes(search) ||
    post?.content?.toLowerCase().includes(search) ||
    post?.category?.name?.toLowerCase().includes(search) ||
    (Array.isArray(post?.tags) &&
      post.tags.some((t) => t?.name?.toLowerCase().includes(search)));

  const matchesCategory =
    !selectedCategory || post?.category?._id === selectedCategory;

  const matchesTags =
    selectedTags.length === 0 ||
    (Array.isArray(post?.tags) &&
      selectedTags.every((tagId) =>
        post.tags.some((t) => t._id === tagId)
      ));

  return matchesSearch && matchesCategory && matchesTags;

  
});

    



  const handleCreatePost = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
       data.append('title', formData.title);
       data.append('content', formData.content);
       data.append('category', formData.categoryId);
      formData.tagIds.forEach((tag) => data.append('tags', tag) );
      if (image ) data.append('media', image)
      const res = await axios.post(
        "http://localhost:3000/api/posts", data, 
           { withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
    })
        
      
    
      setPosts([...posts, res.data.post]);
      setFormData({ categoryId: "", tagIds: [], title: "", content: "" });
      setImage(null);
      alert("Post created!")
      setActiveTab("list");
    } catch (err) {
      console.error(err);
    }
  };


const handleUpdatePost = async (e) => {
  e.preventDefault();

  // Confirmation popup
  if (!window.confirm("Do you want to update this post?")) return;

  if (!editId) {
    alert("No post selected for editing!");
    return;
  }

  try {
    const data = new FormData();
    data.append("title", formData.title);
    data.append("content", formData.content);
    data.append("category", formData.categoryId);

    // Append tags properly
    if (Array.isArray(formData.tagIds)) {
      formData.tagIds.forEach((tag) => data.append("tags", tag));
    }

    // Append new media only if a file was selected
    if (image) {
      data.append("media", image);
    }

    const res = await axios.put(
      `http://localhost:3000/api/posts/${editId}`,
      data,
      {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      }
    );

    const updatedPost = res.data.data;

    //  Update local state
    setPosts((prevPosts) =>
      prevPosts.map((p) => (p._id === editId ? updatedPost : p))
    );

    // Reset form
    setFormData({ categoryId: "", tagIds: [], title: "", content: "" });
    setImage(null);
    setEditId(null);
    setShowModal(false);

    // Update preview image if backend returned new one
    if (updatedPost?.mediaUrl) {
      setPreviewUrl(updatedPost.mediaUrl);
    }

    alert(" Post updated successfully!");
  } catch (err) {
    console.error(" Update failed:", err);
    alert("Failed to update post. Please try again.");
  }
};



  const handleDeletePost = async (id) => {
     if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      await axios.delete(`http://localhost:3000/api/posts/${id}`, {
        withCredentials: true
      });
      setPosts(posts.filter((p) => p._id !== id));
      alert("Post deleted!");
    } catch (err) {
      console.error(err);
    }
  };

  const handleLike = async (id) => {
  try {
    await axios.put(
      `http://localhost:3000/api/posts/${id}/like`,
      {},
      { withCredentials: true }
    );

    //  Optimistically update posts
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post._id === id
          ? { ...post, likes: [...post.likes, user._id] } // add current user
          : post
      )
    );
  } catch (err) {
    console.error("Error liking post:", err.response?.data || err.message);
  }
};

const handleUnlike = async (postId) => {
  try {
    await axios.put(
      `http://localhost:3000/api/posts/${postId}/unlike`,
      {},
      { withCredentials: true }
    );

    
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post._id === postId
          ? { ...post, likes: post.likes.filter((id) => id !== user._id) } // remove current user
          : post
      )
    );
  } catch (err) {
    console.error("Error unliking post:", err.response?.data || err.message);
  }
};

const toggleLike = async (id, isLiked) => {
    try {
      const endpoint = isLiked ? "unlike" : "like";
      await axios.put(
        `http://localhost:3000/api/posts/${id}/${endpoint}`,
        {},
        { withCredentials: true }
      );

      //  update likes instantly in UI
      setPosts((prev) =>
        prev.map((post) =>
          post._id === id
            ? {
                ...post,
                likes: isLiked
                  ? post.likes.filter((id) => id !== user._id) // remove like
                  : [...post.likes, user._id], // add like
              }
            : post
        )
      );
    } catch (err) {
      console.error("Error toggling like:", err.response?.data || err.message);
    }
  };

  // Add a comment



    // Optimistically update UI
    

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

      {/* File Upload */}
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
            <option key={tag._id} value={tag._id}>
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

      {/* 🔍 Search + Filters */}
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
        
        <div className="flex gap-2 mt-4">
        <button className=" rounded bg-red-600"
          disabled={currentPage == 1}
          onClick={() => setCurrentPage((prev) => prev - 1)}
        >
          Prev
        </button>

        <span>
          Page {currentPage} of {totalPages}
        </span>

        <button className=" rounded bg-green-600"
          disabled={currentPage == totalPages}
          onClick={() => setCurrentPage((prev) => prev + 1)}
        >
          Next
        </button>
      </div>
      </div>

     

{/* Posts */}
{loading ? (
  <p>Loading...</p>
) : posts.length > 0 ? (   //  show only user's posts
  <div className="grid grid-cols-3 gap-4">
    {posts.map((post) => {
      const isLiked = post.likes?.includes(user._id); // check if user already liked

      return (
        <div key={post._id} className="border p-4 rounded shadow">
          {/* Post title & content with highlight */}
          <h2 className="font-semibold">
            {highlightText(post?.title, searchQuery)}
          </h2>
          <p>{highlightText(post?.content?.substring(0, 100), searchQuery)}...</p>

          {/* Category */}
          <p className="mt-2">
            <strong>Category:</strong>{" "}
            {highlightText(post?.category?.name || "N/A", searchQuery)}
          </p>

          {/* Tags */}
          <p>
            <strong>Tags:</strong>{" "}
            {Array.isArray(post.tags) && post.tags.length > 0
              ? post.tags.map((t, i) => (
                  <span key={t._id}>
                    {highlightText(t.name, searchQuery)}
                    {i < post.tags.length - 1 && ", "}
                  </span>
                ))
              : "N/A"}
          </p>

          {/* Media */}
          {post.mediaUrl && (
            <img
              src={post.mediaUrl}
              alt={post.title}
              className="w-full h-48 object-cover rounded mt-2"
            />
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-2 mt-4">
            <button
              onClick={() => {
                setSelectedPost(post);
                setShowModal(true);
              }}
              className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
            >
              Preview
            </button>

            <button
              type="button"
              onClick={() => handleEditClick(post)}
              className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
            >
              Update
            </button>

            <button
              type="button"
              onClick={() => handleDeletePost(post._id)}
              className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
            >
              Delete
            </button>
          </div>

          {/* Like & Comment Row */}
          <div className="flex items-center justify-between mt-3 text-sm text-gray-700">
            {/* Likes */}
            <button
              onClick={() => (isLiked ? handleUnlike(post._id) : handleLike(post._id))}
              className="flex items-center gap-1 hover:underline"
            >
              👍 {post.likes?.length || 0}
            </button>

            {/* Comment Button */}
            <button
              onClick={() => handleOpenComments(post)}
              className="text-blue-600 hover:underline"
            >
              💬 {post.comments?.length || 0} Comments
            </button>
          </div>
        </div>
      );
    })}
  </div>
) : (
  <p>No posts found</p>
)}

          
          

  {/* Modal */}
  {showModal && selectedPost && (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-96 relative">
        {/* Close */}
        <button
          onClick={() => {
            setShowModal(false);
            setEditId(null);
            setFormData({ categoryId: "", tagIds: [], title: "", content: "" });
            setPreviewUrl("");
            setImage(null);
          }}
          className="absolute top-2 right-2 text-gray-600 hover:text-black"
        >
          ✕
        </button>

        {/* Preview Mode */}
        {!editId ? (
          <>
            <h3 className="text-2xl font-bold mb-4">{selectedPost.title}</h3>
            <p className="text-gray-700 whitespace-pre-line">
              {selectedPost.content}
            </p>
            <p className="text-sm text-gray-500 mt-4">
              Created: {new Date(selectedPost.createdAt).toLocaleString()}
            </p>
            <p>
              <strong>Category:</strong> {selectedPost.category?.name || "N/A"}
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
                setImage(null);
              }}
              className="mt-4 bg-blue-500 text-white px-4 py-2 rounded"
            >
              Edit Post
            </button>
          </>
        ) : (
          /* Edit Mode */
          <form onSubmit={handleUpdatePost} className="space-y-4">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files[0];
                setImage(file);
                if (file) {
                  setPreviewUrl(URL.createObjectURL(file));
                }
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
                  setFormData({
                    categoryId: "",
                    tagIds: [],
                    title: "",
                    content: "",
                  });
                  setPreviewUrl("");
                  setImage(null);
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
  )    

}

  
</div>
)
} 


      



export default Dashboard;