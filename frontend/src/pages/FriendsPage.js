import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, UserPlus, UserCheck, Flame, Code2, X, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3001";

export default function FriendsPage() {
  const { session } = useAuth();
  const [developers, setDevelopers] = useState([]);
  const [followingIds, setFollowingIds] = useState(() => {
    try {
      const saved = localStorage.getItem("grindmapFollowingIds");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedDev, setSelectedDev] = useState(null);

  useEffect(() => {
    localStorage.setItem("grindmapFollowingIds", JSON.stringify(followingIds));
  }, [followingIds]);

  useEffect(() => {
    if (!session?.access_token) {
      setLoading(false);
      return;
    }

    fetch(`${API_BASE_URL}/api/users/leaderboard`, {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.users)) {
          setDevelopers(data.users.filter((u) => !u.isCurrentUser));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [session?.access_token]);

  const toggleFollow = (id) => {
    setFollowingIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const filtered = developers.filter(
    (d) =>
      d.name.toLowerCase().includes(query.toLowerCase()) ||
      d.handle.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
              Friends & Network
            </h1>
            <span className="rounded-full bg-teal-500/10 px-2.5 py-0.5 text-xs font-semibold text-teal-600 dark:text-teal-400">
              Registered Developers
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Discover fellow GrindMap developers and follow their coding progress.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or @handle..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center dark:border-zinc-800">
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            {developers.length === 0
              ? "No other registered developers found yet."
              : "No developers match your search."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((dev) => {
            const isFollowing = followingIds.includes(dev.id);
            return (
              <div
                key={dev.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-[#111114]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <button onClick={() => setSelectedDev(dev)} className="text-left">
                      <h3 className="text-base font-bold text-slate-900 hover:text-violet-600 dark:text-zinc-50 dark:hover:text-violet-400">
                        {dev.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">
                        @{dev.handle}
                      </p>
                    </button>
                    <button
                      onClick={() => toggleFollow(dev.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        isFollowing
                          ? "border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                          : "bg-violet-600 text-white hover:bg-violet-500"
                      }`}
                    >
                      {isFollowing ? (
                        <>
                          <UserCheck className="h-3.5 w-3.5" /> Following
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-3.5 w-3.5" /> Follow
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-zinc-800">
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-zinc-300">
                    <Code2 className="h-3.5 w-3.5 text-violet-500" />
                    {dev.totalSolved} solved
                  </span>
                  <span className="inline-flex items-center gap-1 text-teal-600 dark:text-teal-400">
                    <Flame className="h-3.5 w-3.5" />
                    {dev.streak}d streak
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedDev && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-[#111114]">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-50">
                  {selectedDev.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  @{selectedDev.handle}
                </p>
              </div>
              <button
                onClick={() => setSelectedDev(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-600 dark:text-zinc-300">
              Total Solved: <strong>{selectedDev.totalSolved}</strong> • Current Streak:{" "}
              <strong>{selectedDev.streak} days</strong>
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
}
