import React from "react";

export default function UserCard({ user }) {
  return (
    <div className="border rounded-lg p-4 shadow-md bg-gray-50 mb-3">
      <h3 className="text-lg font-semibold">{user.userName}</h3>
      <p className="text-gray-600">{user.email}</p>
      <p className="text-sm text-blue-600">Role: {user.role}</p>

      <div className="mt-3 flex gap-2">
        <button className="bg-yellow-500 text-white px-3 py-1 rounded">Make Admin</button>
        <button className="bg-red-500 text-white px-3 py-1 rounded">Delete</button>
      </div>
    </div>
  );
}
