import { useState, useEffect } from "react";
import axios from "axios";

const AdminDashboard = ({ user }) => {
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [commentsMap, setCommentsMap] = useState({});

  useEffect(() => {
    if (user?.role === "admin") {
      fetchUsers();
      fetchPosts(currentPage);
    } else {
      setLoading(false);
    }
  }, [user, currentPage]);

  // Fetch users
  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/users", {
        withCredentials: true,
      });
      setUsers(res.data.data || res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  // Fetch posts with pagination
  const fetchPosts = async (page = 1) => {
    try {
      const res = await axios.get(
        `http://localhost:3000/api/posts?page=${page}&limit=5`,
        { withCredentials: true }
      );
      setPosts(res.data.posts || []);
      setCurrentPage(res.data.currentPage);
      setTotalPages(res.data.totalPages);

      const map = {};
      fetchPosts.forEach((post) => {
        map[post._id] = post.comments || [];
    
      });
      setCommentsMap(map);
      
    } catch (err) { 
      console.error("Error fetching posts:", err);
    } finally {
      setLoading(false);
    }
  };

  // Delete user
  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await axios.delete(`http://localhost:3000/api/users/${id}`, {
        withCredentials: true,
      });
      setUsers(users.filter((u) => u._id !== id));
    } catch (err) {
      console.error("Error deleting user:", err);
    }
  };

  // Make admin
  const handleMakeAdmin = async (id) => {
    try {
      const { data } = await axios.put(
        `http://localhost:3000/api/users/${id}/make-admin`,
        {},
        { withCredentials: true }
      );
      // update role in state instead of removing user
      setUsers((prev) =>
        prev.map((u) => (u._id === id ? { ...u, role: "admin" } : u))
      );
    } catch (err) {
      console.error("Error in making admin:", err);
    }
  };

  // Approve post
  const handleApprovePost = async (id) => {
    try {
      const res = await axios.put(
        `http://localhost:3000/api/posts/${id}/approve`,
        {},
        { withCredentials: true }
      );
      setPosts(posts.map((p) => (p._id === id ? res.data : p)));
    } catch (err) {
      console.error("Error approving post:", err);
    }
  };

  // Delete post
  const handleDeletePost = async (id) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      await axios.delete(`http://localhost:3000/api/posts/${id}`, {
        withCredentials: true,
      });
      setPosts(posts.filter((p) => p._id !== id));
    } catch (err) {
      console.error("Error deleting post:", err);
    }
  };

  // Delete comment
  const deleteComment = async (postId, id) => {
    try {
      const { data } = await axios.delete(
        `http://localhost:3000/api/comments/${id}`,
        { withCredentials: true }
      );
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId ? { ...p, comments: data.comments } : p
        )
      );
    } catch (err) {
      console.error("Error deleting comment:", err);
    }
  };

  if (loading) return <p className="p-4">Loading admin dashboard...</p>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      {/* Tabs */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveTab("users")}
          className={`px-4 py-2 rounded-md ${
            activeTab === "users" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
        >
          Manage Users
        </button>
        <button
          onClick={() => setActiveTab("posts")}
          className={`px-4 py-2 rounded-md ${
            activeTab === "posts" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
        >
          Manage Posts
        </button>
      </div>

      {/* Users tab */}
      {activeTab === "users" && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Users List</h2>
          {users.length === 0 ? (
            <p>No users found.</p>
          ) : (
            <table className="w-full border border-gray-200 rounded-lg overflow-hidden">
              <thead className="bg-gray-100">
                <tr>
                  <th className="py-2 px-4 border">Username</th>
                  <th className="py-2 px-4 border">Email</th>
                  <th className="py-2 px-4 border">Role</th>
                  <th className="py-2 px-4 border">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="text-center">
                    <td className="py-2 px-4 border">{u.userName}</td>
                    <td className="py-2 px-4 border">{u.email}</td>
                    <td className="py-2 px-4 border capitalize">{u.role}</td>
                    <td className="py-2 px-4 border">
                      <div className="flex gap-3 justify-center">
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600"
                        >
                          Delete
                        </button>
                        {u.role !== "admin" && (
                          <button
                            onClick={() => handleMakeAdmin(u._id)}
                            className="bg-green-500 text-white px-3 py-1 rounded-md hover:bg-green-600"
                          >
                            Make Admin
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Manage Posts */}
      {activeTab === "posts" && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Posts List</h2>
          {posts.length === 0 ? (
            <p>No posts found.</p>
          ) : (
            <ul className="space-y-4">
              {posts.map((p) => (
                <li key={p._id} className="border p-4 rounded-md bg-gray-50">
                  {/* Post Info */}
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <strong className="block text-lg">{p.title}</strong>
                      <p className="text-gray-600 text-sm">{p.content}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Author: {p.author?.userName} 
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprovePost(p._id)}
                        className="bg-green-500 text-white px-3 py-1 rounded-md hover:bg-green-600 text-sm"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleDeletePost(p._id)}
                        className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {/* Likes & Comments Count */}
                  <div className="flex justify-between text-sm text-gray-700 mb-2">
                    <span>👍 {p.likes?.length || 0}</span>
                    <span>💬 {p.comments?.length || 0} Comments</span>
                  </div>

                  {/* Comments Section */}
                  <div className="border-t pt-2">
                    <h4 className="font-medium text-sm text-gray-700">
                      Comments:
                    </h4>

                    {p.comments && p.comments.length > 0 ? (
                      <ul className="space-y-2 mt-2">
                        {p.comments.map((c) => (
                          <li
                            key={c._id}
                            className="flex justify-between items-center bg-gray-50 px-3 py-2 rounded shadow-sm"
                          >
                            <div>
                              <p className="text-sm">{c.text}</p>
                              <p className="text-xs text-gray-500">
                                By {c.userId?.userName || "Unknown"}
                              </p>
                            </div>

                            {/* Show delete option only to admin or the comment owner */}
                            {user &&
                              (c.userId?._id === user._id ||
                                user.role === "admin" ) && (
                                <button
                                  onClick={() => deleteComment(p._id, c._id)}
                                  className="text-red-500 hover:underline text-xs"
                                >
                                  Delete
                                </button>
                              )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-gray-500 mt-2">
                        No comments yet.
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Pagination */}
          <div className="flex justify-center mt-4 gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="px-3 py-1 border bg-blue-500 rounded disabled:opacity-50"
            >
              Prev
            </button>
            <span className="px-3 py-1">
              Page {currentPage} of {totalPages}
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="px-3 py-1 border bg-red-500 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
