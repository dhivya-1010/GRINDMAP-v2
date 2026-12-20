import React, { useState } from "react";
import { motion } from "framer-motion";
import { Network, Lock, CheckCircle2, Sparkles, ArrowRight } from "lucide-react";
import { useUniverse } from "../context/UniverseContext";

const STATUS_STYLE = {
  mastered: "border-teal-500/40 bg-teal-500/10 text-teal-600 dark:text-teal-400",
  in_progress: "border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-400",
  available: "border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  locked: "border-slate-200 bg-slate-100 text-slate-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-500",
};

export default function SkillIntelligencePage() {
  const { overview } = useUniverse();
  const nodes = overview?.skills?.nodes || [];
  const [selected, setSelected] = useState(null);

  const groups = ["Arrays", "Trees", "Graphs"];
  const activeNode = selected || nodes[0];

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
            Skill Intelligence Map
          </h1>
          <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-violet-600 dark:text-violet-400">
            <Network className="h-3.5 w-3.5" /> Dependency Graph
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
          Prerequisite skill pathways unlocked by your verified problem-solving milestones.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          {groups.map((grp) => {
            const groupNodes = nodes.filter((n) => n.group === grp);
            return (
              <div
                key={grp}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-[#111114]"
              >
                <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-zinc-50">
                  {grp} Track
                </h2>
                <div className="flex flex-wrap items-center gap-2.5">
                  {groupNodes.map((node, idx) => (
                    <React.Fragment key={node.id}>
                      <button
                        type="button"
                        onClick={() => setSelected(node)}
                        className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                          STATUS_STYLE[node.status]
                        } ${
                          activeNode?.id === node.id
                            ? "ring-2 ring-violet-500 ring-offset-2 dark:ring-offset-[#111114]"
                            : ""
                        }`}
                      >
                        {node.status === "locked" ? (
                          <Lock className="h-3.5 w-3.5" />
                        ) : node.status === "mastered" ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <Sparkles className="h-3.5 w-3.5" />
                        )}
                        <span>{node.name}</span>
                        <span className="opacity-75">({node.proficiency}%)</span>
                      </button>
                      {idx < groupNodes.length - 1 && (
                        <ArrowRight className="h-4 w-4 text-slate-400 dark:text-zinc-600" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-[#111114]">
          {activeNode ? (
            <div className="space-y-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                  {activeNode.group} • {activeNode.status.replace("_", " ")}
                </span>
                <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-zinc-50">
                  {activeNode.name}
                </h3>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-zinc-400">
                  <span>Proficiency</span>
                  <span>{activeNode.proficiency}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-violet-600"
                    style={{ width: `${activeNode.proficiency}%` }}
                  />
                </div>
              </div>

              {activeNode.prereq && (
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Prerequisite: <strong className="capitalize">{activeNode.prereq.replace("-", " ")}</strong>
                </p>
              )}

              <div>
                <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-zinc-200">
                  Recommended Problems
                </p>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-zinc-300">
                  {activeNode.problems.map((p) => (
                    <li
                      key={p}
                      className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900"
                    >
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500">Select a skill node to inspect.</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
