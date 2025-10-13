import { useState, useEffect } from "react";
import API from "../api/axios";
import PostCard from "../components/PostCard";
import _ from "lodash-es";

const Home = ({ user }) => {
  const [posts, setPosts] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentsMap, setCommentsMap] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 5;

  // Group posts by username
  const groupedPosts = _.groupBy(
    posts,
    (post) => post.author?.userName || "Unknown"
  );

  //  Fetch posts whenever user or page changes
  useEffect(() => {
    if (!user) {
      setPosts([]);
      setProfile(null);
      setCommentsMap({});
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const { data } = await API.get(
          `/posts?page=${currentPage}&limit=${limit}`,
          {
            withCredentials: true,
          }
        );

        setPosts(data.posts || []);
        setTotalPages(data.totalPages || 1);

        // Fetch comments for each post
        const commentsPromises = (data.posts || []).map((post) =>
          API.get(`/comments/${post._id}`).then((res) => ({
            postId: post._id,
            comments: res.data || [],
          }))
        );

        const allComments = await Promise.all(commentsPromises);
        const map = {};
        allComments.forEach((item) => {
          map[item.postId] = item.comments;
        });
        setCommentsMap(map);
      } catch (err) {
        console.error("Error fetching posts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Fetch current profile
    API.get("/auth/me", { withCredentials: true })
      .then((res) => setProfile(res.data.user || null))
      .catch(() => setProfile(null));
  }, [user, currentPage]);

  //  Like toggle
  const toggleLike = async (postId, isLiked) => {
    try {
      const url = `/posts/${postId}/${isLiked ? "unlike" : "like"}`;
      await API.put(url, {}, { withCredentials: true });

      // Refresh current page posts
      const { data } = await API.get(
        `/posts?page=${currentPage}&limit=${limit}`,
        {
          withCredentials: true,
        }
      );
      setPosts(data.posts || []);
    } catch (err) {
      console.error("Error toggling like:", err);
    }
  };

  //  Add comment
  const addComment = async (postId, content) => {
    try {
      const res = await API.post(
        `/comments/${postId}`,
        { content },
        { withCredentials: true }
      );

      const newComment = res.data; // backend sends comment directly
      setCommentsMap((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] || []), newComment],
      }));
    } catch (err) {
      console.error("Error adding comment:", err.response?.data || err.message);
    }
  };

  //  Update comment
  const updateComment = async (postId, commentId, newContent) => {
    try {
      const { data } = await API.put(
        `/comments/${commentId}`,
        { content: newContent },
        { withCredentials: true }
      );

      setCommentsMap((prev) => ({
        ...prev,
        [postId]: prev[postId].map((c) =>
          c._id === commentId
            ? { ...c, content: data.content || newContent }
            : c
        ),
      }));
    } catch (err) {
      console.error("Error updating comment:", err);
    }
  };

  //  Delete comment
  const deleteComment = async (postId, commentId) => {
    try {
      await API.delete(`/comments/${commentId}`, { withCredentials: true });
      setCommentsMap((prev) => ({
        ...prev,
        [postId]: (prev[postId] || []).filter((c) => c._id !== commentId),
      }));
    } catch (err) {
      console.error("Error deleting comment:", err);
    }
  };

  return (
    <div className="p-6">
      {/* Welcome message */}
      <div className="mb-6 p-4 bg-gray-100 rounded-lg shadow">
        {!user ? (
          <p className="text-red-600 font-semibold">
            Please login to manage posts and view profile.
          </p>
        ) : user.role === "admin" ? (
          <p className="text-blue-600 font-semibold">
            Welcome Admin. You can manage posts and users.
          </p>
        ) : (
          <p className="text-green-600 font-semibold">
            Welcome User! You can see all posts.
          </p>
        )}
      </div>

      {/* Posts */}
      {user && (
        <div>
          {loading ? (
            <p>Loading posts...</p>
          ) : Object.keys(groupedPosts).length > 0 ? (
            Object.keys(groupedPosts).map((userName) => (
              <div key={userName} className="mb-6">
                <h2 className="text-xl font-bold mb-2">Posts by {userName}</h2>

                <div className="grid md:grid-cols-2 gap-4">
                  {groupedPosts[userName].map((post) => (
                    <PostCard
                      key={post._id}
                      post={post}
                      user={user}
                      toggleLike={toggleLike}
                      addComment={addComment}
                      updateComment={updateComment}
                      deleteComment={deleteComment}
                      comments={commentsMap[post._id] || []}
                      isDashboard={false}
                    />
                  ))}
                </div>
              </div>
            ))
          ) : (
            <p>No posts available.</p>
          )}

          {/*  Pagination Controls */}
          <div className="flex justify-center gap-3 mt-8">
            <button
              className="px-4 py-2 bg-red-600 rounded disabled:opacity-50"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            >
              Prev
            </button>
            <span className="font-medium">
              Page {currentPage} of {totalPages}
            </span>
            <button
              className="px-4 py-2 bg-green-600 rounded disabled:opacity-50"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
