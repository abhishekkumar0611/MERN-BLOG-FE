import React from "react";

const PostCard = ({ post, user, toggleLike, openComments }) => {
  const isLiked = user && post.likes.includes(user._id);

  return (
    <div className="border rounded shadow p-4">
      {/* Title */}
      <h2 className="font-semibold text-lg">{post.title}</h2>
      
      {/* Content */}
      <p className="text-gray-700">{post.content.substring(0, 100)}...</p>

      {/* Media */}
      {post.mediaUrl && (
        <img
          src={post.mediaUrl}
          alt={post.title}
          className="w-full h-40 object-cover rounded mt-2"
        />
      )}

      {/* Like & Comment Row */}
      <div className="flex items-center justify-between mt-3 text-sm text-gray-700">
        {/* Likes */}
        <button
          onClick={() => toggleLike(post._id, isLiked)}
          className={`px-3 py-1 rounded ${
            isLiked ? "bg-red-500 text-white" : "bg-gray-200 text-black"
          }`}
        >
          👍 {isLiked ? "Unlike" : "Like"} ({post.likes?.length || 0})
        </button>

        {/* Comment Button */}
        <button
          onClick={() => openComments(post)}
          className="text-blue-600 hover:underline"
        >
          💬 {post.comments?.length || 0} Comments
        </button>
      </div>
    </div>
  );
};

export default PostCard;
