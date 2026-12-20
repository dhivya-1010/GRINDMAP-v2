import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from "recharts";
import { Dna, Fingerprint, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useUniverse } from "../context/UniverseContext";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { getChartTheme } from "../utils/chartTheme";
import ChartCard from "../components/ui/ChartCard";

export default function DeveloperDnaPage({ mode = "dna" }) {
  const { overview } = useUniverse();
  const { profile } = useAuth();
  const { theme } = useTheme();
  const chartTheme = getChartTheme(theme);

  const dna = overview?.dna;
  const dimensions = dna?.dimensions || [];

  const radarData = dimensions.map((d) => ({
    subject: d.label.replace(" DNA", ""),
    score: d.score,
    fullMark: 100,
  }));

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
              {mode === "twin" ? "Developer Twin" : "Developer DNA"}
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-violet-600 dark:text-violet-400">
              {mode === "twin" ? (
                <Fingerprint className="h-3.5 w-3.5" />
              ) : (
                <Dna className="h-3.5 w-3.5" />
              )}
              {dna?.archetype || "Analyzing..."}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Evidence-based 5-dimension developer identity for{" "}
            <strong>{profile?.fullName}</strong>.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-center dark:border-zinc-800 dark:bg-[#111114]">
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">DNA Index</p>
          <p className="text-xl font-bold text-violet-600 dark:text-violet-400">
            {dna?.average ?? 0}/100
          </p>
        </div>
      </div>

      {dna?.insufficientData && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-700 dark:text-amber-300">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              Insufficient synced activity to score your Developer DNA accurately.
              Connect GitHub, LeetCode, or Codeforces to generate real scores.
            </span>
          </div>
          <Link
            to="/platforms"
            className="rounded-lg bg-amber-500 px-3 py-1.5 font-semibold text-white hover:bg-amber-400"
          >
            Connect Platforms
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="5-Dimension DNA Radar"
          subtitle="Measured strictly from synced coding platforms & streaks"
        >
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke={chartTheme.gridStroke} />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: chartTheme.axisStroke, fontSize: 12 }}
                />
                <PolarRadiusAxis
                  domain={[0, 100]}
                  tick={{ fill: chartTheme.axisStroke, fontSize: 10 }}
                />
                <Radar
                  name="DNA Score"
                  dataKey="score"
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.35}
                />
                <Tooltip
                  contentStyle={chartTheme.tooltipStyle}
                  itemStyle={chartTheme.tooltipItemStyle}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Scoring Formulas & Supporting Evidence"
          subtitle="Transparent calculation for every dimension"
        >
          <div className="space-y-3">
            {dimensions.map((d) => (
              <div
                key={d.key}
                className="rounded-xl border border-slate-200 p-3.5 dark:border-zinc-800"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900 dark:text-zinc-50">
                    {d.label}
                  </span>
                  <span className="text-sm font-bold text-violet-600 dark:text-violet-400">
                    {d.score}/100
                  </span>
                </div>
                <p className="mt-1 text-xs text-teal-600 dark:text-teal-400">
                  Evidence: {d.evidence}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">
                  Formula: {d.formula}
                </p>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {!dna?.insufficientData && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <ChartCard title="Top Strengths" subtitle="Highest-scoring DNA signals">
            <ul className="space-y-2 text-sm text-teal-600 dark:text-teal-400">
              {(dna?.strengths || []).map((s) => (
                <li key={s} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" /> {s}
                </li>
              ))}
            </ul>
          </ChartCard>
          <ChartCard title="Skill Gaps" subtitle="Highest-leverage improvement areas">
            <ul className="space-y-2 text-sm text-amber-600 dark:text-amber-400">
              {(dna?.weaknesses || []).map((w) => (
                <li key={w} className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" /> {w}
                </li>
              ))}
            </ul>
          </ChartCard>
        </div>
      )}
    </motion.div>
  );
}
