
import React from "react";

export default function PostCard({ post }) {
  return (
    <div className="border rounded-lg p-4 shadow-md bg-white mb-4">
      <h2 className="text-xl font-bold">{post.title}</h2>
      
      <p className="mt-2">{post.content.substring(0, 100)}...</p>
      <div className="mt-4 flex gap-2">
        <button className="bg-blue-500 text-white px-3 py-1 rounded">Read More</button>
        <button className="bg-yellow-500 text-white px-3 py-1 rounded">Edit</button>
        <button className="bg-red-500 text-white px-3 py-1 rounded">Delete</button>
      </div>
    </div>
  );
}
