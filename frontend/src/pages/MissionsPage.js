import React from "react";
import { motion } from "framer-motion";
import { Flag, Clock, Award, Lock, Play, CheckCircle2 } from "lucide-react";
import { useUniverse } from "../context/UniverseContext";

const BADGE = {
  completed: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  in_progress: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  available: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  locked: "bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400",
};

export default function MissionsPage() {
  const { overview, updateMissionStatus } = useUniverse();
  const missions = overview?.missions || [];

  const totalXp = missions
    .filter((m) => m.status === "completed")
    .reduce((sum, m) => sum + (m.reward_xp || 0), 0);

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
            Developer Missions
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Adaptive missions generated from your real platform metrics and skill gaps.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-center dark:border-zinc-800 dark:bg-[#111114]">
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">Mission XP</p>
          <p className="inline-flex items-center gap-1 text-lg font-bold text-teal-600 dark:text-teal-400">
            <Award className="h-4 w-4" /> {totalXp} XP
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {missions.map((m) => (
          <div
            key={m.mission_key}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-[#111114]"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-violet-500/10 px-2 py-0.5 text-[11px] font-semibold text-violet-600 dark:text-violet-400">
                  <Flag className="h-3 w-3" /> {m.skill_category} • {m.difficulty}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                    BADGE[m.status]
                  }`}
                >
                  {m.status.replace("_", " ")}
                </span>
              </div>

              <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-zinc-50">
                {m.title}
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-zinc-300">
                {m.description}
              </p>

              <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-slate-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {m.duration}
                </span>
                <span>Criteria: {m.criteria}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-zinc-800">
              <span className="text-xs font-bold text-violet-600 dark:text-violet-400">
                +{m.reward_xp} XP
              </span>

              {m.status === "locked" ? (
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <Lock className="h-3.5 w-3.5" /> Locked
                </span>
              ) : m.status === "completed" ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 dark:text-teal-400">
                  <CheckCircle2 className="h-4 w-4" /> Completed
                </span>
              ) : (
                <div className="flex gap-2">
                  {m.status === "available" && (
                    <button
                      type="button"
                      onClick={() => updateMissionStatus(m, "in_progress")}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      <Play className="h-3 w-3" /> Start
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => updateMissionStatus(m, "completed")}
                    className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500"
                  >
                    Mark Complete
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
