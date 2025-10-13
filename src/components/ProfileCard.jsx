const ProfileCard = ({ user, logout, onEdit }) => {
  return (
    <div className="bg-white shadow-md rounded p-6">
      

      <p>
        <strong>User Name:</strong> {user.userName}
      </p>
      <p>
        <strong>Email:</strong> {user.email}
      </p>
      <p>
        <strong>Role:</strong> {user.role}
      </p>

      <div className="flex gap-3 mt-4">
        <button
          onClick={logout}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Logout
        </button>

        <button
          onClick={onEdit}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Edit Profile
        </button>
      </div>
    </div>
  );
};

export default ProfileCard;


