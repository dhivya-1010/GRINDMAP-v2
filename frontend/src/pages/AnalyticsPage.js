import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { BarChart3, Flame, CalendarCheck, Award } from "lucide-react";
import { useGrindMap } from "../context/GrindMapContext";
import { useTheme } from "../context/ThemeContext";
import { getChartTheme } from "../utils/chartTheme";
import StatCard from "../components/ui/StatCard";
import ChartCard from "../components/ui/ChartCard";
import {
  SAMPLE_WEEKLY_ACTIVITY,
  SAMPLE_MONTHLY_ACTIVITY,
  SAMPLE_DIFFICULTY_DISTRIBUTION,
} from "../data/sampleData";

export default function AnalyticsPage() {
  const { platformData, streak, totalSolved, hasRealPlatformData } = useGrindMap();
  const { theme } = useTheme();
  const chartTheme = getChartTheme(theme);
  const [range, setRange] = useState("weekly");

  const activeDays = Array.isArray(platformData.heatmap)
    ? platformData.heatmap.filter((d) => d.count > 0).length
    : 0;

  const platformComparison = [
    { name: "LeetCode", value: platformData.leetcode?.totalSolved || 0 },
    { name: "Codeforces", value: platformData.codeforces?.solved || 0 },
    { name: "GitHub Repos", value: platformData.github?.publicRepos || 0 },
  ];

  const difficultyData = platformData.leetcode
    ? [
        { name: "Easy", value: platformData.leetcode.easySolved || 0, color: "#14B8A6" },
        { name: "Medium", value: platformData.leetcode.mediumSolved || 0, color: "#3B82F6" },
        { name: "Hard", value: platformData.leetcode.hardSolved || 0, color: "#7C3AED" },
      ]
    : SAMPLE_DIFFICULTY_DISTRIBUTION;

  const trendData =
    range === "monthly" || range === "yearly"
      ? SAMPLE_MONTHLY_ACTIVITY.map((m) => ({ label: m.week, value: m.solved }))
      : SAMPLE_WEEKLY_ACTIVITY.map((d) => ({ label: d.day, value: d.problems }));

  const consistencyScore = hasRealPlatformData
    ? Math.min(100, Math.round((streak.count || 0) * 8 + activeDays * 2))
    : 76;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            Developer Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Activity trends, platform comparisons, and consistency metrics.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-zinc-800 dark:bg-[#111114]">
          {["daily", "weekly", "monthly", "yearly"].map((tab) => (
            <button
              key={tab}
              onClick={() => setRange(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                range === tab
                  ? "bg-violet-600 text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-blue-500/25 bg-blue-500/5 px-4 py-3 text-xs text-slate-700 dark:text-zinc-300">
        <strong>Data Transparency:</strong> Platform totals and difficulty distributions reflect{" "}
        {hasRealPlatformData ? "your live synced data" : "0 until synced"}. Historical multi-week trend
        charts display clearly labeled sample data when long-term daily snapshots are not yet stored.
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Consistency Score"
          value={`${consistencyScore}%`}
          subtitle={hasRealPlatformData ? "Calculated from active streak" : "Sample baseline"}
          icon={BarChart3}
          accent="purple"
        />
        <StatCard
          title="Current / Longest Streak"
          value={`${streak.count || 0}d / ${streak.longest || streak.count || 0}d`}
          subtitle="Daily coding continuity"
          icon={Flame}
          accent="teal"
        />
        <StatCard
          title="Active Days Logged"
          value={activeDays}
          subtitle="From synced GitHub events"
          icon={CalendarCheck}
          accent="blue"
        />
        <StatCard
          title="Combined Solved"
          value={totalSolved}
          subtitle="LeetCode + Codeforces"
          icon={Award}
          accent="purple"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title={`Activity Trend (${range})`}
          subtitle="Sample historical series until multi-day snapshots accumulate"
          action={
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
              Sample Series
            </span>
          }
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridStroke} />
                <XAxis dataKey="label" stroke={chartTheme.axisStroke} fontSize={12} />
                <YAxis stroke={chartTheme.axisStroke} fontSize={12} />
                <Tooltip
                  contentStyle={chartTheme.tooltipStyle}
                  itemStyle={chartTheme.tooltipItemStyle}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#8B5CF6"
                  fill="rgba(139,92,246,0.2)"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Platform Comparison"
          subtitle="Live comparison across connected platforms"
          action={
            <span className="rounded-full bg-violet-500/10 px-2.5 py-0.5 text-[11px] font-medium text-violet-600 dark:text-violet-400">
              {hasRealPlatformData ? "Real Data" : "Awaiting Sync"}
            </span>
          }
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridStroke} />
                <XAxis dataKey="name" stroke={chartTheme.axisStroke} fontSize={12} />
                <YAxis stroke={chartTheme.axisStroke} fontSize={12} />
                <Tooltip
                  contentStyle={chartTheme.tooltipStyle}
                  itemStyle={chartTheme.tooltipItemStyle}
                />
                <Bar dataKey="value" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <ChartCard
        title="Problem-Solving Difficulty Distribution"
        subtitle={platformData.leetcode ? "Live LeetCode breakdown" : "Sample breakdown"}
      >
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={difficultyData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                >
                  {difficultyData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={chartTheme.tooltipStyle}
                  itemStyle={chartTheme.tooltipItemStyle}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3">
            {difficultyData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-zinc-800"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm font-medium text-slate-800 dark:text-zinc-100">
                    {item.name}
                  </span>
                </div>
                <span className="text-sm font-bold text-slate-900 dark:text-zinc-50">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </ChartCard>
    </div>
  );
}
