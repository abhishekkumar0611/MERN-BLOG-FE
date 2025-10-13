import { useState, useEffect } from "react";
import API from "../api/axios";
import ProfileCard from "../components/ProfileCard";
import { useNavigate } from "react-router-dom";

const Profile = ({ user, handleLogout }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false); // toggle edit mode
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    API.get("/auth/me", { withCredentials: true })
      .then((res) => {
        setProfile(res.data.user);
        setUserName(res.data.user.userName);
        setEmail(res.data.user.email);
      })
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, []);

  // Redirect to login if not logged in
  useEffect(() => {
    if (!loading && !profile) {
      navigate("/login");
    }
  }, [loading, profile, navigate]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put(
        "/users/update",
        { userName, email },
        { withCredentials: true }
      );
      setProfile(res.data.user);
      setEditing(false);
      alert("Profile updated successfully!");
    } catch (err) {
      setMessage(err.response?.data?.message || "Error updating profile");
    }
  };

  if (loading) return <p className="p-4">Loading your profile...</p>;

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center">Your Profile</h1>

      {!editing ? (
        <>
         <ProfileCard user={profile} logout={handleLogout} onEdit={() => setEditing(true)} />

        </>
      ) : (
        <form
          onSubmit={handleUpdate}
          className="bg-white shadow p-4 rounded space-y-4"
        >
          <div>
            <label className="block text-sm font-medium">Username</label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full px-3 py-2 border rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border rounded"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
            >
              Cancel
            </button>
          </div>

          {message && <p className="text-sm mt-2 text-green-600">{message}</p>}
        </form>
      )}
    </div>
  );
};

export default Profile;
