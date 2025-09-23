import { useState, useEffect } from "react";
import axios from 'axios';

const UserList = () => {
    const [users, setUsers] = useState([]);
    
    const [loading, setLoading ] = useState(true);

    useEffect(() => {
    axios
      .get("http://localhost:3000/api/users", { withCredentials: true })
      .then((res) => {
        setUsers(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching users:", err);
        setLoading(false);
      });
  }, []);

    if (loading) return <p>Loading users...</p>;

     if (!users.length) return <p className="p-4">No users found</p>;

    return (
        <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">All Users</h2>
      <div className="space-y-4">
        {users.map((user) => (
          <div
            key={user._id}
            className="p-4 border rounded shadow-sm bg-white"
          >
            <p className="font-semibold">{user.userName}</p>
            <p className="text-gray-600">Role: {user.role}</p>
            <p className="text-gray-600">Email: {user.email}</p>
          </div>
        ))}
      </div>
    </div>
    )
};

export default UserList;