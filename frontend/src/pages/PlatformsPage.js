import React, { useEffect, useState } from "react";
import {
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Clock,
} from "lucide-react";
import { useGrindMap } from "../context/GrindMapContext";

const PLATFORMS = [
  {
    key: "github",
    name: "GitHub",
    accent: "text-teal-600 dark:text-teal-400",
    url: (u) => `https://github.com/${u}`,
  },
  {
    key: "leetcode",
    name: "LeetCode",
    accent: "text-violet-600 dark:text-violet-400",
    url: (u) => `https://leetcode.com/${u}`,
  },
  {
    key: "codeforces",
    name: "Codeforces",
    accent: "text-blue-600 dark:text-blue-400",
    url: (u) => `https://codeforces.com/profile/${u}`,
  },
];

export default function PlatformsPage() {
  const {
    usernames,
    setUsernames,
    platformData,
    syncStatus,
    syncSinglePlatform,
    syncAllPlatforms,
  } = useGrindMap();

  const [inputs, setInputs] = useState(usernames);

  useEffect(() => {
    setInputs(usernames);
  }, [usernames]);

  const handleSyncOne = async (key) => {
    const next = { ...usernames, [key]: inputs[key] };
    setUsernames(next);
    await syncSinglePlatform(key, inputs[key]);
  };

  const handleSyncAll = async () => {
    setUsernames(inputs);
    await syncAllPlatforms(inputs);
  };

  const anyLoading = Object.values(syncStatus).some((s) => s.loading);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            Coding Platforms
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Connect, refresh, and monitor real-time statistics from GitHub, LeetCode, and Codeforces.
          </p>
        </div>

        <button
          onClick={handleSyncAll}
          disabled={anyLoading}
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${anyLoading ? "animate-spin" : ""}`} />
          Refresh All
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {PLATFORMS.map((plat) => {
          const status = syncStatus[plat.key] || {};
          const stats = platformData[plat.key];
          const handle = inputs[plat.key] || "";

          return (
            <div
              key={plat.key}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-[#111114]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h2 className={`text-lg font-bold ${plat.accent}`}>{plat.name}</h2>
                  {handle && (
                    <a
                      href={plat.url(handle)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-violet-600 dark:text-zinc-400 dark:hover:text-violet-400"
                    >
                      Profile <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={handle}
                    onChange={(e) =>
                      setInputs((prev) => ({ ...prev, [plat.key]: e.target.value }))
                    }
                    placeholder={`Enter ${plat.name} username`}
                    className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                  />
                  <button
                    onClick={() => handleSyncOne(plat.key)}
                    disabled={status.loading}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${status.loading ? "animate-spin" : ""}`}
                    />
                    Sync
                  </button>
                </div>

                {status.error && (
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-400">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{status.error}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSyncOne(plat.key)}
                      disabled={status.loading}
                      className="shrink-0 rounded bg-rose-500/15 px-2 py-1 text-[11px] font-semibold hover:bg-rose-500/25"
                    >
                      Retry
                    </button>
                  </div>
                )}

                <div className="mt-5 space-y-2.5 text-sm">
                  {status.loading ? (
                    <div className="space-y-2 animate-pulse">
                      <div className="h-4 rounded bg-slate-200 dark:bg-zinc-800" />
                      <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-zinc-800" />
                    </div>
                  ) : !stats ? (
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      Not synced yet. Enter a valid username and click Sync.
                    </p>
                  ) : plat.key === "github" ? (
                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-900 dark:text-zinc-100">
                      <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-zinc-900">
                        <span className="text-slate-500 dark:text-zinc-400">Public Repos</span>
                        <p className="mt-0.5 text-base font-bold">{stats.publicRepos}</p>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-zinc-900">
                        <span className="text-slate-500 dark:text-zinc-400">7d Events</span>
                        <p className="mt-0.5 text-base font-bold">{stats.recentActivityCount}</p>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-zinc-900">
                        <span className="text-slate-500 dark:text-zinc-400">Followers</span>
                        <p className="mt-0.5 text-base font-bold">{stats.followers}</p>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-zinc-900">
                        <span className="text-slate-500 dark:text-zinc-400">Following</span>
                        <p className="mt-0.5 text-base font-bold">{stats.following}</p>
                      </div>
                    </div>
                  ) : plat.key === "leetcode" ? (
                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-900 dark:text-zinc-100">
                      <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-zinc-900">
                        <span className="text-slate-500 dark:text-zinc-400">Total Solved</span>
                        <p className="mt-0.5 text-base font-bold">{stats.totalSolved}</p>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-zinc-900">
                        <span className="text-slate-500 dark:text-zinc-400">Ranking</span>
                        <p className="mt-0.5 text-base font-bold">#{stats.ranking}</p>
                      </div>
                      <div className="col-span-2 flex justify-between rounded-lg bg-slate-50 p-2.5 dark:bg-zinc-900">
                        <span className="text-teal-500">Easy: {stats.easySolved}</span>
                        <span className="text-blue-500">Med: {stats.mediumSolved}</span>
                        <span className="text-violet-500">Hard: {stats.hardSolved}</span>
                      </div>
                      <div className="col-span-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-slate-600 dark:bg-zinc-900 dark:text-zinc-300">
                        Reputation: <strong>{stats.reputation ?? 0}</strong>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-900 dark:text-zinc-100">
                      <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-zinc-900">
                        <span className="text-slate-500 dark:text-zinc-400">Rating</span>
                        <p className="mt-0.5 text-base font-bold">{stats.rating}</p>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-zinc-900">
                        <span className="text-slate-500 dark:text-zinc-400">Solved</span>
                        <p className="mt-0.5 text-base font-bold">{stats.solved}</p>
                      </div>
                      <div className="col-span-2 rounded-lg bg-slate-50 p-2.5 dark:bg-zinc-900">
                        <span className="text-slate-500 dark:text-zinc-400">Rank: </span>
                        <strong className="capitalize">{stats.rank}</strong>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-zinc-800 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {status.lastSynced
                    ? `Synced ${new Date(status.lastSynced).toLocaleTimeString()}`
                    : stats
                      ? "Cached locally"
                      : "Never synced"}
                </span>
                {stats && !status.error && (
                  <span className="inline-flex items-center gap-1 text-teal-600 dark:text-teal-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Ready
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
