import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Flame,
  CheckCircle2,
  Calendar,
  Target,
  Activity,
  RefreshCw,
  ArrowRight,
  GitBranch,
  AlertCircle,
  Download,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useGrindMap } from "../context/GrindMapContext";
import { useTheme } from "../context/ThemeContext";
import { getChartTheme } from "../utils/chartTheme";
import StatCard from "../components/ui/StatCard";
import ChartCard from "../components/ui/ChartCard";
import NeuralNetworkGraph from "../components/neural/NeuralNetworkGraph";

export default function DashboardPage() {
  const {
    usernames,
    setUsernames,
    platformData,
    syncStatus,
    streak,
    dailyGoal,
    goals,
    activities,
    syncAllPlatforms,
    totalSolved,
    hasRealPlatformData,
    weeklyActivity,
    exportProgressSnapshot,
  } = useGrindMap();

  const { theme } = useTheme();
  const chartTheme = getChartTheme(theme);
  const [localHandles, setLocalHandles] = useState(usernames);

  useEffect(() => {
    setLocalHandles(usernames);
  }, [usernames]);

  const isSyncing =
    syncStatus.github.loading ||
    syncStatus.leetcode.loading ||
    syncStatus.codeforces.loading;

  const activeDays = Array.isArray(platformData.heatmap)
    ? platformData.heatmap.filter((d) => d.count > 0).length
    : 0;

  const todayISO = new Date().toISOString().split("T")[0];
  const todayCount =
    (platformData.heatmap?.find((d) => d.date === todayISO)?.count || 0) +
    (platformData.codeforces?.todaySubmissions || 0);

  const consistencyScore = hasRealPlatformData
    ? Math.min(100, Math.round((streak.count || 0) * 8 + activeDays * 2))
    : 0;

  const difficultyData = platformData.leetcode
    ? [
        { name: "Easy", value: platformData.leetcode.easySolved || 0, color: "#14B8A6" },
        { name: "Medium", value: platformData.leetcode.mediumSolved || 0, color: "#3B82F6" },
        { name: "Hard", value: platformData.leetcode.hardSolved || 0, color: "#7C3AED" },
      ]
    : [];

  const handleQuickSync = async (e) => {
    e.preventDefault();
    setUsernames(localHandles);
    await syncAllPlatforms(localHandles);
  };

  const syncErrors = Object.entries(syncStatus)
    .filter(([, s]) => s.error)
    .map(([plat, s]) => `${plat}: ${s.error}`);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
              Developer Overview
            </h1>
            <span className="rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-violet-600 dark:text-violet-400">
              {hasRealPlatformData ? "Live Synced" : "Ready to Sync"}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Real-time coding analytics, streak tracking, and your Developer Growth Map.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportProgressSnapshot}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <Link
            to="/analytics"
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-500"
          >
            Deep Analytics
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <form
        onSubmit={handleQuickSync}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-[#111114]"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            value={localHandles.github}
            onChange={(e) =>
              setLocalHandles((p) => ({ ...p, github: e.target.value }))
            }
            placeholder="GitHub username"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
          <input
            type="text"
            value={localHandles.leetcode}
            onChange={(e) =>
              setLocalHandles((p) => ({ ...p, leetcode: e.target.value }))
            }
            placeholder="LeetCode username"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
          <input
            type="text"
            value={localHandles.codeforces}
            onChange={(e) =>
              setLocalHandles((p) => ({ ...p, codeforces: e.target.value }))
            }
            placeholder="Codeforces handle"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
          <button
            type="submit"
            disabled={isSyncing}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
            {isSyncing ? "Syncing..." : "Sync Platforms"}
          </button>
        </div>

        {syncErrors.length > 0 && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-400">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{syncErrors.join(" • ")}</span>
          </div>
        )}
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Problems Solved"
          value={totalSolved}
          subtitle={
            hasRealPlatformData
              ? `LeetCode ${platformData.leetcode?.totalSolved || 0} + CF ${platformData.codeforces?.solved || 0}`
              : "Sync LeetCode or Codeforces to populate"
          }
          icon={CheckCircle2}
          accent="purple"
        />
        <StatCard
          title="Current Streak"
          value={`${streak.count || 0} days`}
          subtitle={`Longest streak: ${streak.longest || streak.count || 0} days`}
          icon={Flame}
          accent="teal"
        />
        <StatCard
          title="GitHub Contributions"
          value={platformData.github?.recentActivityCount ?? 0}
          subtitle={
            platformData.github
              ? `${platformData.github.publicRepos} public repos`
              : "Connect GitHub to track events"
          }
          icon={GitBranch}
          accent="blue"
        />
        <StatCard
          title="Active Coding Days"
          value={activeDays}
          subtitle="Recorded from synced GitHub activity"
          icon={Calendar}
          accent="teal"
        />
        <StatCard
          title="Daily Goal Progress"
          value={`${todayCount} / ${dailyGoal}`}
          subtitle={`${Math.min(100, Math.round((todayCount / dailyGoal) * 100))}% of daily target`}
          icon={Target}
          accent="purple"
        />
        <StatCard
          title="Coding Consistency Score"
          value={`${consistencyScore}%`}
          subtitle={hasRealPlatformData ? "Derived from streak & active days" : "Sync platforms to calculate"}
          icon={Activity}
          accent="blue"
        />
      </div>

      <NeuralNetworkGraph height={440} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartCard
            title="7-Day Activity Trend"
            subtitle="Real GitHub events and GrindMap activity across the last 7 days"
            action={
              <span className="rounded-full bg-teal-500/10 px-2.5 py-0.5 text-[11px] font-medium text-teal-600 dark:text-teal-400">
                Real Data
              </span>
            }
          >
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyActivity}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridStroke} />
                  <XAxis dataKey="day" stroke={chartTheme.axisStroke} fontSize={12} />
                  <YAxis allowDecimals={false} stroke={chartTheme.axisStroke} fontSize={12} />
                  <Tooltip
                    contentStyle={chartTheme.tooltipStyle}
                    itemStyle={chartTheme.tooltipItemStyle}
                  />
                  <Line
                    type="monotone"
                    dataKey="events"
                    name="GitHub Events"
                    stroke="#8B5CF6"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="actions"
                    name="GrindMap Actions"
                    stroke="#14B8A6"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <ChartCard
          title="Difficulty Breakdown"
          subtitle={
            platformData.leetcode
              ? "Live LeetCode problem distribution"
              : "Sync your LeetCode handle to view breakdown"
          }
          action={
            <span className="rounded-full bg-violet-500/10 px-2.5 py-0.5 text-[11px] font-medium text-violet-600 dark:text-violet-400">
              {platformData.leetcode ? "Real Data" : "Not Synced"}
            </span>
          }
        >
          {difficultyData.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-4 text-center dark:border-zinc-800">
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                No LeetCode data synced yet.
              </p>
              <Link
                to="/platforms"
                className="mt-2 text-xs font-semibold text-violet-600 hover:underline dark:text-violet-400"
              >
                Connect LeetCode →
              </Link>
            </div>
          ) : (
            <>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={difficultyData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={4}
                    >
                      {difficultyData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={chartTheme.tooltipStyle}
                      itemStyle={chartTheme.tooltipItemStyle}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-4 text-xs">
                {difficultyData.map((d) => (
                  <div key={d.name} className="flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: d.color }}
                    />
                    <span className="text-slate-600 dark:text-zinc-300">
                      {d.name}: <strong>{d.value}</strong>
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Recent Activity Timeline"
          subtitle="Live platform syncs, DSA completions, and goal events"
          action={
            <Link
              to="/activity"
              className="text-xs font-medium text-violet-600 hover:underline dark:text-violet-400"
            >
              Open Calendar
            </Link>
          }
        >
          {activities.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500 dark:text-zinc-400">
              No recorded activity yet. Sync a platform above or complete a DSA pattern.
            </p>
          ) : (
            <ul className="space-y-3">
              {activities.slice(0, 5).map((act) => (
                <li
                  key={act.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2.5 dark:border-zinc-800/80 dark:bg-zinc-900/50"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-zinc-100">
                      {act.title}
                    </p>
                    {act.detail && (
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">
                        {act.detail}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-400 dark:text-zinc-500">
                    {new Date(act.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </ChartCard>

        <ChartCard
          title="Personal Milestones"
          subtitle="Your active coding goals"
          action={
            <Link
              to="/goals"
              className="text-xs font-medium text-violet-600 hover:underline dark:text-violet-400"
            >
              Manage Goals
            </Link>
          }
        >
          {goals.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                No goals created yet.
              </p>
              <Link
                to="/goals"
                className="mt-2 inline-block text-xs font-semibold text-violet-600 hover:underline dark:text-violet-400"
              >
                Create your first goal →
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {goals.slice(0, 3).map((goal) => {
                const pct = Math.min(100, Math.round((goal.current / goal.target) * 100));
                return (
                  <li key={goal.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-zinc-100">
                        {goal.title}
                      </span>
                      <span className="text-slate-500 dark:text-zinc-400">
                        {goal.current}/{goal.target} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-violet-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </ChartCard>
      </div>
    </motion.div>
  );
}
