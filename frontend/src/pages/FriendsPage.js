import React, { useEffect, useState } from "react";
import { Search, UserPlus, UserCheck, Flame, Code2, X } from "lucide-react";
import { DEMO_DEVELOPERS } from "../data/sampleData";

export default function FriendsPage() {
  const [developers, setDevelopers] = useState(() => {
    try {
      const saved = localStorage.getItem("grindmapDemoFriends");
      return saved ? JSON.parse(saved) : DEMO_DEVELOPERS;
    } catch {
      return DEMO_DEVELOPERS;
    }
  });
  const [query, setQuery] = useState("");
  const [selectedDev, setSelectedDev] = useState(null);

  useEffect(() => {
    localStorage.setItem("grindmapDemoFriends", JSON.stringify(developers));
  }, [developers]);

  const toggleFollow = (id) => {
    setDevelopers((prev) =>
      prev.map((d) => (d.id === id ? { ...d, following: !d.following } : d))
    );
  };

  const filtered = developers.filter(
    (d) =>
      d.name.toLowerCase().includes(query.toLowerCase()) ||
      d.handle.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
              Friends & Network
            </h1>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
              Demo Directory
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Search developers, follow peers, and compare activity summaries.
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((dev) => (
          <div
            key={dev.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-[#111114]"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <button
                  onClick={() => setSelectedDev(dev)}
                  className="text-left"
                >
                  <h3 className="text-base font-bold text-slate-900 hover:text-violet-600 dark:text-zinc-50 dark:hover:text-violet-400">
                    {dev.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    @{dev.handle} • {dev.mutuals} mutual connections
                  </p>
                </button>
                <button
                  onClick={() => toggleFollow(dev.id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    dev.following
                      ? "border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                      : "bg-violet-600 text-white hover:bg-violet-500"
                  }`}
                >
                  {dev.following ? (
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
              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-zinc-300">
                {dev.bio}
              </p>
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
        ))}
      </div>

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
            <p className="mt-3 text-sm text-slate-600 dark:text-zinc-300">
              {selectedDev.bio}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {selectedDev.achievements.map((a) => (
                <span
                  key={a}
                  className="rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-medium text-violet-600 dark:text-violet-400"
                >
                  {a}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
