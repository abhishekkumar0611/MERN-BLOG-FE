import React, { useState } from "react";

const PostCard = ({
  post,
  user,
  toggleLike,
  addComment,
  updateComment,
  deleteComment,
  comments = [],
  showActions = false,
  onPreview,
  onEdit,
  onDelete,
  isDashboard = false, // ✅ new prop to know if this card is in Dashboard or Home
}) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editText, setEditText] = useState("");

  const isLiked = user && post.likes?.includes(user._id);

  // Add new comment
  const handleAddComment = () => {
    if (!commentText.trim()) return;
    addComment(post._id, commentText);
    setCommentText("");
  };

  // Start editing a comment
  const handleStartEdit = (commentId, content) => {
    setEditingCommentId(commentId);
    setEditText(content);
  };

  // Save updated comment
  const handleUpdateComment = (commentId) => {
    if (!editText.trim()) return;
    updateComment(post._id, commentId, editText);
    setEditingCommentId(null);
    setEditText("");
  };

  // Delete comment
  const handleDeleteComment = (commentId) => {
    deleteComment(post._id, commentId);
  };

  return (
    <div className="border rounded shadow p-4 mb-4">
      <h2
        className="text-lg font-bold"
        dangerouslySetInnerHTML={{ __html: post.title }}
      ></h2>
      <p
        className="text-gray-700"
        dangerouslySetInnerHTML={{ __html: post.content }}
      ></p>

      {/* Post Image */}
      {post.mediaUrl && (
        <img
          src={post.mediaUrl}
          alt={post.title}
          className="w-full h-40 object-cover rounded mt-2"
        />
      )}

      {/* Action Buttons (Dashboard only) */}
      {showActions && (
        <div className="flex items-center gap-2 mt-4">
          {onPreview && (
            <button
              onClick={() => onPreview(post)}
              className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
            >
              Preview
            </button>
          )}
          {onEdit && (
            <button
              onClick={() => onEdit(post)}
              className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
            >
              Update
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(post)}
              className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
            >
              Delete
            </button>
          )}
        </div>
      )}

      {/* Likes & Comments */}
      <div className="flex items-center justify-between mt-3 text-sm text-gray-700">
        <button
          onClick={() => toggleLike(post._id, isLiked)}
          className={`px-3 py-1 rounded ${
            isLiked ? "bg-red-500 text-white" : "bg-gray-200 text-black"
          }`}
        >
          👍 {isLiked ? "Unlike" : "Like"} ({post.likes?.length || 0})
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className="text-blue-600 hover:underline"
        >
          💬 {comments.length} Comments
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-3">
          <div className="space-y-2">
            {comments.length > 0 ? (
              comments.map((c) => {
                const isCommentAuthor = c.userId?._id === user?._id;
                const isPostAuthor = post.author?._id === user?._id;

                return (
                  <div
                    key={c._id}
                    className="p-2 bg-gray-100 rounded text-sm flex justify-between"
                  >
                    <div className="flex-1">
                      <span className="font-semibold">
                        {c.userId?.userName || "Unknown"}
                      </span>{" "}
                      {editingCommentId === c._id ? (
                        <input
                          type="text"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="border px-2 py-1 rounded ml-2"
                        />
                      ) : (
                        c.content
                      )}
                    </div>

                    {/* Comment Actions */}
                    <div className="flex gap-2 text-xs">
                      {/*  On Home: Comment author can Edit/Delete */}
                      {!isDashboard && isCommentAuthor && (
                        <>
                          {editingCommentId === c._id ? (
                            <>
                              <button
                                onClick={() => handleUpdateComment(c._id)}
                                className="text-green-600 hover:underline"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => {
                                  setEditingCommentId(null);
                                  setEditText("");
                                }}
                                className="text-gray-600 hover:underline"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() =>
                                  handleStartEdit(c._id, c.content)
                                }
                                className="text-blue-600 hover:underline"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteComment(c._id)}
                                className="text-red-600 hover:underline"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </>
                      )}

                      {/*  On Dashboard: Only post author can Delete comments */}
                      {isDashboard && isPostAuthor && (
                        <button
                          onClick={() => handleDeleteComment(c._id)}
                          className="text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-gray-500 text-sm">No comments yet.</p>
            )}
          </div>

          {/* Add Comment (only on Home) */}
          {!isDashboard && user && (
            <div className="flex mt-2 gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 border px-2 py-1 rounded"
              />
              <button
                onClick={handleAddComment}
                className="bg-blue-500 text-white px-3 py-1 rounded"
              >
                Post
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PostCard;
