import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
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

export default function AnalyticsPage() {
  const { platformData, streak, totalSolved, hasRealPlatformData, weeklyActivity, activities } =
    useGrindMap();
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
    : [];

  const trendData = useMemo(() => {
    if (range === "daily" || range === "weekly") {
      return weeklyActivity.map((d) => ({
        label: d.day,
        value: d.events + d.actions,
      }));
    }
    const daysCount = range === "monthly" ? 30 : 90;
    return Array.from({ length: daysCount }, (_, idx) => {
      const d = new Date(Date.now() - (daysCount - 1 - idx) * 86400000);
      const iso = d.toISOString().slice(0, 10);
      const gh = platformData.heatmap?.find((item) => item.date === iso)?.count || 0;
      const act = activities.filter((a) => a.timestamp?.slice(0, 10) === iso).length;
      return { label: iso.slice(5), value: gh + act };
    });
  }, [range, weeklyActivity, platformData.heatmap, activities]);

  const consistencyScore = hasRealPlatformData
    ? Math.min(100, Math.round((streak.count || 0) * 8 + activeDays * 2))
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            Developer Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Live activity trends, platform comparisons, and consistency metrics.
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Consistency Score"
          value={`${consistencyScore}%`}
          subtitle={hasRealPlatformData ? "Calculated from streak & active days" : "Sync platforms to calculate"}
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
          title={`Real Activity Trend (${range})`}
          subtitle="GitHub events + GrindMap logged actions"
          action={
            <span className="rounded-full bg-teal-500/10 px-2.5 py-0.5 text-[11px] font-medium text-teal-600 dark:text-teal-400">
              Real Data
            </span>
          }
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridStroke} />
                <XAxis dataKey="label" stroke={chartTheme.axisStroke} fontSize={12} />
                <YAxis allowDecimals={false} stroke={chartTheme.axisStroke} fontSize={12} />
                <Tooltip
                  contentStyle={chartTheme.tooltipStyle}
                  itemStyle={chartTheme.tooltipItemStyle}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  name="Activity"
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
                <YAxis allowDecimals={false} stroke={chartTheme.axisStroke} fontSize={12} />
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
        subtitle={platformData.leetcode ? "Live LeetCode breakdown" : "Sync LeetCode to view difficulty breakdown"}
      >
        {difficultyData.length === 0 ? (
          <p className="py-10 text-center text-xs text-slate-500 dark:text-zinc-400">
            No LeetCode data synced yet.
          </p>
        ) : (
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
        )}
      </ChartCard>
    </motion.div>
  );
}
