import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Flame, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useGrindMap } from "../context/GrindMapContext";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3001";

export default function LeaderboardPage() {
  const { session } = useAuth();
  const { profile, totalSolved, streak, platformData } = useGrindMap();
  const [period, setPeriod] = useState("all-time");
  const [remoteUsers, setRemoteUsers] = useState([]);
  const [loading, setLoading] = useState(true);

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
          setRemoteUsers(data.users);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [session?.access_token]);

  const rankedRows = useMemo(() => {
    const multiplier = period === "weekly" ? 0.15 : period === "monthly" ? 0.45 : 1;

    const baseList =
      remoteUsers.length > 0
        ? remoteUsers
        : [
            {
              id: "you",
              name: profile.displayName || "You",
              handle: profile.username || "developer",
              totalSolved,
              streak: streak.count || 0,
              githubEvents: platformData.github?.recentActivityCount || 0,
              connectedPlatforms: Object.keys(platformData).filter(
                (k) => k !== "heatmap" && k !== "lastSyncedAt"
              ),
              isCurrentUser: true,
            },
          ];

    const scored = baseList.map((dev) => {
      const solvedScaled = Math.round((dev.totalSolved || 0) * multiplier);
      const score =
        solvedScaled * 2 + (dev.streak || 0) * 10 + (dev.githubEvents || 0) * 5;
      return { ...dev, solvedDisplay: solvedScaled, score };
    });

    scored.sort((a, b) => b.score - a.score);

    let currentRank = 1;
    return scored.map((item, idx) => {
      if (idx > 0 && item.score < scored[idx - 1].score) {
        currentRank = idx + 1;
      }
      return { ...item, rank: currentRank };
    });
  }, [period, remoteUsers, profile, totalSolved, streak, platformData]);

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
              Leaderboard
            </h1>
            <span className="rounded-full bg-teal-500/10 px-2.5 py-0.5 text-xs font-semibold text-teal-600 dark:text-teal-400">
              Live Supabase Rankings
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Metric: Score = (Solved × 2) + (Streak × 10) + (7d GitHub Events × 5)
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-zinc-800 dark:bg-[#111114]">
          {["weekly", "monthly", "all-time"].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                period === p
                  ? "bg-violet-600 text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-[#111114]">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
              <tr>
                <th className="px-5 py-3">Rank</th>
                <th className="px-5 py-3">Developer</th>
                <th className="px-5 py-3">Solved</th>
                <th className="px-5 py-3">Streak</th>
                <th className="px-5 py-3">Platforms</th>
                <th className="px-5 py-3 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
              {rankedRows.map((row) => (
                <tr
                  key={row.id}
                  className={
                    row.isCurrentUser
                      ? "bg-violet-500/5 dark:bg-violet-500/10"
                      : "hover:bg-slate-50/70 dark:hover:bg-zinc-900/40"
                  }
                >
                  <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-zinc-50">
                    <span className="inline-flex items-center gap-1.5">
                      {row.rank <= 3 && <Trophy className="h-4 w-4 text-amber-500" />}
                      #{row.rank}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900 dark:text-zinc-50">
                      {row.name} {row.isCurrentUser && "(You)"}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      @{row.handle}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-700 dark:text-zinc-200">
                    {row.solvedDisplay}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1 text-teal-600 dark:text-teal-400">
                      <Flame className="h-3.5 w-3.5" /> {row.streak}d
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1">
                      {(row.connectedPlatforms || []).length === 0 ? (
                        <span className="text-xs text-slate-400 dark:text-zinc-500">
                          None synced
                        </span>
                      ) : (
                        row.connectedPlatforms.map((plat) => (
                          <span
                            key={plat}
                            className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium capitalize text-violet-600 dark:text-violet-400"
                          >
                            {plat}
                          </span>
                        ))
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right font-bold text-violet-600 dark:text-violet-400">
                    {row.score}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </motion.div>
  );
}
