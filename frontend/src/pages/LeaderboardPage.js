import React, { useMemo, useState } from "react";
import { Trophy, Flame } from "lucide-react";
import { useGrindMap } from "../context/GrindMapContext";
import { DEMO_DEVELOPERS } from "../data/sampleData";

export default function LeaderboardPage() {
  const { profile, totalSolved, streak, platformData } = useGrindMap();
  const [period, setPeriod] = useState("all-time");

  const rankedRows = useMemo(() => {
    const multiplier = period === "weekly" ? 0.15 : period === "monthly" ? 0.45 : 1;

    const currentUserRow = {
      id: "you",
      name: profile.displayName || "You",
      handle: profile.username || "developer",
      totalSolved,
      streak: streak.count || 0,
      githubEvents: platformData.github?.recentActivityCount || 0,
      achievements: ["You (Live)"],
      isCurrentUser: true,
    };

    const all = [...DEMO_DEVELOPERS, currentUserRow].map((dev) => {
      const solvedScaled = Math.round(dev.totalSolved * multiplier);
      const score =
        solvedScaled * 2 + (dev.streak || 0) * 10 + (dev.githubEvents || 0) * 5;
      return { ...dev, solvedDisplay: solvedScaled, score };
    });

    all.sort((a, b) => b.score - a.score);

    let currentRank = 1;
    return all.map((item, idx) => {
      if (idx > 0 && item.score < all[idx - 1].score) {
        currentRank = idx + 1;
      }
      return { ...item, rank: currentRank };
    });
  }, [period, profile, totalSolved, streak, platformData]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
              Leaderboard
            </h1>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
              Demo Peers + Your Live Stats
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
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
            <tr>
              <th className="px-5 py-3">Rank</th>
              <th className="px-5 py-3">Developer</th>
              <th className="px-5 py-3">Solved</th>
              <th className="px-5 py-3">Streak</th>
              <th className="px-5 py-3">Achievements</th>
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
                    {row.name}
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
                    {row.achievements.map((a) => (
                      <span
                        key={a}
                        className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium text-violet-600 dark:text-violet-400"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-3.5 text-right font-bold text-violet-600 dark:text-violet-400">
                  {row.score}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
