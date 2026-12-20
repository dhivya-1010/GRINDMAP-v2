import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { TrendingUp, Sparkles, Sliders } from "lucide-react";
import { useUniverse } from "../context/UniverseContext";
import { useTheme } from "../context/ThemeContext";
import { getChartTheme } from "../utils/chartTheme";
import StatCard from "../components/ui/StatCard";
import ChartCard from "../components/ui/ChartCard";

export default function GrowthIntelligencePage() {
  const { overview, simulateFuture } = useUniverse();
  const { theme } = useTheme();
  const chartTheme = getChartTheme(theme);

  const [scenario, setScenario] = useState("consistent_dsa");
  const [weeks, setWeeks] = useState(8);
  const [hoursPerWeek, setHoursPerWeek] = useState(10);
  const [simResult, setSimResult] = useState(null);

  useEffect(() => {
    simulateFuture({ scenario, weeks, hoursPerWeek })
      .then((res) => {
        if (res) setSimResult(res);
      })
      .catch(() => {});
  }, [scenario, weeks, hoursPerWeek, simulateFuture]);

  const measured = overview?.growth?.measured || {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
          Growth Intelligence &amp; Future Me Simulator
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
          Measured developer progress paired with scenario-based growth projections.
        </p>
      </div>

      {/* Measured Results */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Current Streak (Measured)"
          value={`${measured.currentStreak || 0}d`}
          icon={TrendingUp}
          accent="teal"
        />
        <StatCard
          title="Longest Streak (Measured)"
          value={`${measured.longestStreak || 0}d`}
          icon={TrendingUp}
          accent="purple"
        />
        <StatCard
          title="Connected Platforms"
          value={measured.connectedPlatforms || 0}
          icon={Sparkles}
          accent="blue"
        />
        <StatCard
          title="Completed Missions"
          value={measured.completedMissions || 0}
          icon={Sparkles}
          accent="teal"
        />
      </div>

      <div className="rounded-xl border border-violet-500/25 bg-violet-500/5 px-4 py-3 text-xs text-slate-700 dark:text-zinc-300">
        <strong>Evidence-Based Insight:</strong> {overview?.growth?.insight}
      </div>

      {/* Future Me Simulator */}
      <ChartCard
        title="Future Me Simulator"
        subtitle="Explore estimated skill trajectories (clearly labeled estimates, not guaranteed outcomes)"
        action={
          <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
            Estimated Projection
          </span>
        }
      >
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-zinc-300">
              Focus Scenario
            </label>
            <select
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            >
              <option value="consistent_dsa">Practising DSA Consistently</option>
              <option value="backend_dev">Learning Backend Development</option>
              <option value="projects">Building Projects</option>
              <option value="system_design">Improving System Design</option>
              <option value="interview_prep">Preparing for Interviews</option>
            </select>
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-zinc-300">
              <Sliders className="h-3.5 w-3.5" /> Horizon: {weeks} weeks
            </label>
            <input
              type="range"
              min="4"
              max="24"
              step="4"
              value={weeks}
              onChange={(e) => setWeeks(Number(e.target.value))}
              className="w-full accent-violet-600"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-zinc-300">
              Weekly Commitment: {hoursPerWeek} hrs/wk
            </label>
            <input
              type="range"
              min="2"
              max="30"
              step="2"
              value={hoursPerWeek}
              onChange={(e) => setHoursPerWeek(Number(e.target.value))}
              className="w-full accent-violet-600"
            />
          </div>
        </div>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={simResult?.trajectory || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridStroke} />
              <XAxis dataKey="week" stroke={chartTheme.axisStroke} fontSize={12} />
              <YAxis domain={[0, 100]} stroke={chartTheme.axisStroke} fontSize={12} />
              <Tooltip
                contentStyle={chartTheme.tooltipStyle}
                itemStyle={chartTheme.tooltipItemStyle}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="problemSolving"
                name="Problem Solving (Est.)"
                stroke="#8B5CF6"
                strokeWidth={2.5}
              />
              <Line
                type="monotone"
                dataKey="technical"
                name="Technical (Est.)"
                stroke="#3B82F6"
                strokeWidth={2.5}
              />
              <Line
                type="monotone"
                dataKey="consistency"
                name="Consistency (Est.)"
                stroke="#14B8A6"
                strokeWidth={2.5}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {simResult?.disclaimer && (
          <p className="mt-3 text-[11px] text-slate-500 dark:text-zinc-400">
            {simResult.disclaimer}
          </p>
        )}
      </ChartCard>
    </motion.div>
  );
}
