import { useState, useEffect } from "react";
import API from "../api/axios";
import PostCard from "../components/PostCard";
import UserCard from "../components/UserCard";
import ProfileCard from "../components/ProfileCard";

const Home = ({ user }) => {
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (user) {
      // Fetch posts
      API.get("/posts", { withCredentials: true })
        .then((res) => setPosts(res.data.data || []))
        .catch((err) => console.error("Error fetching posts:", err));

      // Fetch users
      API.get("/users", { withCredentials: true })
        .then((res) => setUsers(res.data.data || []))
        .catch((err) => console.error("Error fetching users:", err));

      // Fetch current profile
      API.get("/auth/me", { withCredentials: true })
        .then((res) => setProfile(res.data.user || null))
        .catch(() => setProfile(null));
    } else {
      // Ensure data is empty when not logged in
      setPosts([]);
      setUsers([]);
      setProfile(null);
    }
  }, [user]);

  return (
    <div className="p-6">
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
            Welcome User!  You can manage your posts.
          </p>
        )}
      </div>

      {user && (
        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <h2 className="text-2xl font-bold mb-2">Posts</h2>
            {Array.isArray(posts) && posts.length ? (
              posts.map((post) => <PostCard key={post._id} post={post} />)
            ) : (
              <p>No posts available.</p>
            )}
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-2">Users</h2>
            {Array.isArray(users) && users.length ? (
              users.map((userItem) => (
                <UserCard key={userItem._id} user={userItem} />
              ))
            ) : (
              <p>No users found.</p>
            )}
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-2">Your Profile</h2>
            {profile ? (
              <ProfileCard user={profile} />
            ) : (
              <p className="text-gray-600">Please login to view your profile.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
