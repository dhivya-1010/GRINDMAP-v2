import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Swords, Trophy, Flame, Loader2, Shield } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useGrindMap } from "../context/GrindMapContext";
import ChartCard from "../components/ui/ChartCard";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3001";

export default function ArenaPage() {
  const { session } = useAuth();
  const { streak, totalSolved } = useGrindMap();
  const [users, setUsers] = useState([]);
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
        if (Array.isArray(data?.users)) setUsers(data.users);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [session?.access_token]);

  // Arena Score prioritizes consistency & improvement alongside solved count
  const arenaBoard = useMemo(() => {
    return [...users]
      .map((u) => {
        const consistencyWeight = (u.streak || 0) * 15;
        const solvedWeight = Math.round((u.totalSolved || 0) * 1.5);
        const activityWeight = (u.githubEvents || 0) * 6;
        return {
          ...u,
          arenaScore: consistencyWeight + solvedWeight + activityWeight,
        };
      })
      .sort((a, b) => b.arenaScore - a.arenaScore);
  }, [users]);

  const weeklyChallenges = [
    {
      title: "7-Day Unbroken Grind",
      desc: "Maintain at least 1 synced solve or commit every day this week.",
      progress: Math.min(7, streak.count || 0),
      target: 7,
    },
    {
      title: "Pattern Specialist Sprint",
      desc: "Reach 25+ combined problems across LeetCode and Codeforces.",
      progress: Math.min(25, totalSolved),
      target: 25,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            Developer Arena
          </h1>
          <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-violet-600 dark:text-violet-400">
            <Swords className="h-3.5 w-3.5" /> Consistency-Weighted
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
          Compete on consistency, weekly challenges, and real cross-platform growth.
        </p>
      </div>

      {/* Weekly Challenges */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {weeklyChallenges.map((c) => {
          const pct = Math.round((c.progress / c.target) * 100);
          return (
            <ChartCard
              key={c.title}
              title={c.title}
              subtitle={c.desc}
              action={<Shield className="h-4 w-4 text-violet-500" />}
            >
              <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-zinc-400">
                <span>
                  {c.progress} / {c.target}
                </span>
                <span>{pct}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-600 to-teal-400"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </ChartCard>
          );
        })}
      </div>

      {/* Arena Rankings */}
      <ChartCard
        title="Arena Skill Rankings"
        subtitle="Score = (Streak × 15) + (Solved × 1.5) + (7d GitHub Events × 6)"
      >
        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
          </div>
        ) : arenaBoard.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-500 dark:text-zinc-400">
            No Arena competitors found yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-zinc-800">
            {arenaBoard.map((row, idx) => (
              <div
                key={row.id}
                className="flex items-center justify-between py-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 font-bold text-slate-900 dark:text-zinc-50">
                    {idx === 0 ? (
                      <Trophy className="inline h-4 w-4 text-amber-500" />
                    ) : (
                      `#${idx + 1}`
                    )}
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-zinc-50">
                      {row.name} {row.isCurrentUser && "(You)"}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      @{row.handle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <span className="inline-flex items-center gap-1 text-teal-600 dark:text-teal-400">
                    <Flame className="h-3.5 w-3.5" /> {row.streak}d
                  </span>
                  <span className="font-bold text-violet-600 dark:text-violet-400">
                    {row.arenaScore} pts
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </ChartCard>
    </motion.div>
  );
}
