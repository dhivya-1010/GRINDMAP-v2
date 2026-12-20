import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Heart, MessageSquare, Trash2, Edit3, Send, X } from "lucide-react";
import { useGrindMap } from "../context/GrindMapContext";

export default function CommunityPage() {
  const { profile } = useGrindMap();
  const [posts, setPosts] = useState(() => {
    try {
      const saved = localStorage.getItem("grindmapCommunityPosts");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [newContent, setNewContent] = useState("");
  const [newTag, setNewTag] = useState("Progress");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [commentInputs, setCommentInputs] = useState({});
  const [selectedAuthor, setSelectedAuthor] = useState(null);

  useEffect(() => {
    localStorage.setItem("grindmapCommunityPosts", JSON.stringify(posts));
  }, [posts]);

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!newContent.trim()) return;
    const post = {
      id: `post-${Date.now()}`,
      author: profile.displayName || "Developer",
      handle: profile.username || "developer",
      isOwn: true,
      createdAt: new Date().toISOString(),
      tag: newTag,
      content: newContent.trim(),
      likes: 0,
      likedByMe: false,
      comments: [],
    };
    setPosts((prev) => [post, ...prev]);
    setNewContent("");
  };

  const toggleLike = (id) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1,
            }
          : p
      )
    );
  };

  const saveEdit = (id) => {
    if (!editText.trim()) return;
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, content: editText.trim() } : p))
    );
    setEditingId(null);
    setEditText("");
  };

  const deletePost = (id) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  const addComment = (postId) => {
    const text = (commentInputs[postId] || "").trim();
    if (!text) return;
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c-${Date.now()}`,
                  author: profile.displayName || "Developer",
                  text,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : p
      )
    );
    setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
          Developer Community
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
          Log your coding milestones, reflections, and progress updates.
        </p>
      </div>

      <form
        onSubmit={handleCreatePost}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-[#111114]"
      >
        <textarea
          rows={3}
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          placeholder="Share what you solved or built today..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
        <div className="mt-3 flex items-center justify-between">
          <select
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <option value="Progress">Progress</option>
            <option value="DSA Milestone">DSA Milestone</option>
            <option value="Open Source">Open Source</option>
            <option value="System Design">System Design</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
          >
            <Send className="h-3.5 w-3.5" />
            Publish Post
          </button>
        </div>
      </form>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center dark:border-zinc-800">
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            No posts yet — publish your first coding milestone above.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div
              key={post.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-[#111114]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <button
                    onClick={() => setSelectedAuthor(post)}
                    className="text-left text-sm font-bold text-slate-900 hover:text-violet-600 dark:text-zinc-50 dark:hover:text-violet-400"
                  >
                    {post.author}{" "}
                    <span className="font-normal text-slate-500 dark:text-zinc-400">
                      @{post.handle}
                    </span>
                  </button>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400 dark:text-zinc-500">
                    <span>{new Date(post.createdAt).toLocaleString()}</span>
                    <span className="rounded bg-violet-500/10 px-1.5 py-0.5 font-medium text-violet-600 dark:text-violet-400">
                      {post.tag}
                    </span>
                  </div>
                </div>

                {post.isOwn && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingId(post.id);
                        setEditText(post.content);
                      }}
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                      title="Edit post"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => deletePost(post.id)}
                      className="rounded p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                      title="Delete post"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {editingId === post.id ? (
                <div className="mt-3 space-y-2">
                  <textarea
                    rows={2}
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2 text-sm text-slate-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => saveEdit(post.id)}
                      className="rounded-lg bg-violet-600 px-3 py-1 text-xs font-semibold text-white hover:bg-violet-500"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="rounded-lg border border-slate-200 px-3 py-1 text-xs text-slate-700 hover:bg-slate-100 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-zinc-300">
                  {post.content}
                </p>
              )}

              <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs dark:border-zinc-800">
                <button
                  onClick={() => toggleLike(post.id)}
                  className={`inline-flex items-center gap-1.5 font-medium ${
                    post.likedByMe
                      ? "text-rose-500"
                      : "text-slate-500 hover:text-rose-500 dark:text-zinc-400"
                  }`}
                >
                  <Heart className={`h-4 w-4 ${post.likedByMe ? "fill-rose-500" : ""}`} />
                  {post.likes}
                </button>
                <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-zinc-400">
                  <MessageSquare className="h-4 w-4" />
                  {post.comments.length} Comments
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {post.comments.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-zinc-900/70"
                  >
                    <span className="font-semibold text-slate-900 dark:text-zinc-100">
                      {c.author}:{" "}
                    </span>
                    <span className="text-slate-600 dark:text-zinc-300">{c.text}</span>
                  </div>
                ))}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={commentInputs[post.id] || ""}
                    onChange={(e) =>
                      setCommentInputs((p) => ({ ...p, [post.id]: e.target.value }))
                    }
                    placeholder="Write a comment..."
                    className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                  />
                  <button
                    onClick={() => addComment(post.id)}
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
                  >
                    Reply
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedAuthor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-[#111114]">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-zinc-50">
                  {selectedAuthor.author}
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  @{selectedAuthor.handle}
                </p>
              </div>
              <button
                onClick={() => setSelectedAuthor(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-600 dark:text-zinc-300">
              Active member of the GrindMap Developer Community.
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
}
