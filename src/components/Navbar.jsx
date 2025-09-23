import { Link, useNavigate } from "react-router-dom";

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate(0);

  const handleLogoutClick = () => {
    onLogout();
    navigate("/login");
  };

  return (
    <nav className="bg-gray-900 text-white p-4 flex justify-between items-center">
      <div className="text-xl font-bold">
        <Link to="/">MyBlog</Link>
      </div>

      <div className="flex gap-4 items-center">
        <Link to="/" className="hover:text-gray-300">
          Home
        </Link>

        {!user ? (
          <Link
            to="/login"
            className="bg-blue-600 px-4 py-2 rounded"
          >
            Login
          </Link>
        ) : (
          <>
            <Link to="/profile" className="hover:text-gray-300">
              Profile
            </Link>
            {user.role === "admin" && (
              <Link to="/admin" className="hover:text-gray-300">
                Admin Panel
              </Link>
            )}
            <Link to="/dashboard" className="hover:text-gray-300">
              Dashboard
            </Link>
            <button
              onClick={handleLogoutClick}
              className="bg-red-500 px-3 py-1 rounded"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
