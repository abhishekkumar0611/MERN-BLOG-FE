import { useState, useEffect } from "react";
import API from "../api/axios";
import ProfileCard from "../components/ProfileCard";
import { useNavigate } from "react-router-dom";

const Profile = ({ user, handleLogout }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    API.get("/auth/me", { withCredentials: true })
      .then((res) => setProfile(res.data.user))
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, []);

  // Redirect to login if not logged in
  useEffect(() => {
    if (!loading && !profile) {
      navigate("/login");
    }
  }, [loading, profile, navigate]);

  if (loading) return <p className="p-4">Loading your profile...</p>;

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center">Your Profile</h1>
      <ProfileCard user={profile} logout={handleLogout} />
    </div>
  );
};

export default Profile;
