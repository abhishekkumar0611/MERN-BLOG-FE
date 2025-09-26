import { useState, useEffect } from "react";
import API from "../api/axios";
import PostCard from "../components/PostCard";
import _ from "lodash-es";

const Home = ({ user }) => {
  const [posts, setPosts] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Group posts by username for display
  const groupedPosts = _.groupBy(posts, (post) => post.author?.userName || "Unknown");

  // Fetch data
  useEffect(() => {
    if (user) {
      setLoading(true);

      // Fetch posts
      API.get("/posts", { withCredentials: true })
        .then((res) => setPosts(res.data.posts || []))
        .catch((err) => console.error("Error fetching posts:", err))
        .finally(() => setLoading(false));

      // Fetch current profile (optional, used if needed elsewhere)
      API.get("/auth/me", { withCredentials: true })
        .then((res) => setProfile(res.data.user || null))
        .catch(() => setProfile(null));
    } else {
      // Reset when not logged in
      setPosts([]);
      setProfile(null);
      setLoading(false);
    }
  }, [user]);

  // Toggle like functionality
  const toggleLike = async (postId, isLiked) => {
    try {
      const url = `/posts/${postId}/${isLiked ? "unlike" : "like"}`;
      await API.put(url, {}, { withCredentials: true });
      // Refresh posts after like/unlike
      const res = await API.get("/posts", { withCredentials: true });
      setPosts(res.data.posts || []);
    } catch (err) {
      console.error("Error toggling like:", err);
    }
  };

  // Handle comments (open modal or section)
  const openComments = (post) => {
    console.log("Open comments for:", post);
    // 👉 Here you can open a modal and show comments for this post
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
            Welcome User! You can manage your posts.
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
                  {groupedPosts[userName].map((post) => {
                    const isLiked = post.likes?.includes(user?._id);
                    return (
                      <PostCard
                        key={post._id}
                        post={post}
                        user={user}
                        toggleLike={toggleLike}
                        openComments={openComments}
                        isLiked={isLiked}
                      />
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            <p>No posts available.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Home;
