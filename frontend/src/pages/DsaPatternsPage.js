import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Circle,
  ChevronDown,
  ExternalLink,
  Search,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  Timer,
  Zap,
} from "lucide-react";
import { DSA_PATTERNS } from "../data/dsaPatterns";
import { useGrindMap } from "../context/GrindMapContext";

const DIFFICULTY_BADGE = {
  Easy: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  Medium: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  Hard: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
};

const XP_BY_DIFFICULTY = { Easy: 15, Medium: 30, Hard: 60 };

export default function DsaPatternsPage() {
  const { logActivity } = useGrindMap();

  const [solvedIds, setSolvedIds] = useState(() => {
    try {
      const saved = localStorage.getItem("grindmapDsaSolved");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [expandedId, setExpandedId] = useState("two-pointers");
  const [search, setSearch] = useState("");
  const [diffFilter, setDiffFilter] = useState("All");

  // Built-in Focus Sprint Timer (25 min Pomodoro)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    localStorage.setItem("grindmapDsaSolved", JSON.stringify(solvedIds));
  }, [solvedIds]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          logActivity({
            type: "sprint",
            title: "Completed 25-minute Focus Sprint",
            detail: "+25 Focus XP",
          });
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, logActivity]);

  const toggleSolved = (problem, patternName) => {
    setSolvedIds((prev) => {
      const exists = prev.includes(problem.id);
      if (!exists) {
        logActivity({
          type: "dsa",
          title: `Mastered: ${problem.title}`,
          detail: `${patternName} • ${problem.difficulty} (+${XP_BY_DIFFICULTY[problem.difficulty]} XP)`,
        });
        return [...prev, problem.id];
      }
      return prev.filter((id) => id !== problem.id);
    });
  };

  const stats = useMemo(() => {
    const allProblems = DSA_PATTERNS.flatMap((p) => p.problems);
    const solvedSet = new Set(solvedIds);
    const completed = allProblems.filter((p) => solvedSet.has(p.id));
    const xp = completed.reduce(
      (sum, p) => sum + (XP_BY_DIFFICULTY[p.difficulty] || 20),
      0
    );
    const pct = Math.round((completed.length / Math.max(1, allProblems.length)) * 100);
    return {
      total: allProblems.length,
      completed: completed.length,
      xp,
      pct,
    };
  }, [solvedIds]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Header + Focus Sprint Widget */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-[#111114]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                  DSA Pattern Mastery
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-violet-600 dark:text-violet-400">
                  <Sparkles className="h-3 w-3" /> Pattern Roadmap
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
                Master core algorithmic patterns instead of random grinding.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-center dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                  Pattern XP
                </p>
                <p className="inline-flex items-center gap-1 text-base font-bold text-violet-600 dark:text-violet-400">
                  <Zap className="h-4 w-4" /> {stats.xp}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-center dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                  Mastered
                </p>
                <p className="text-base font-bold text-slate-900 dark:text-zinc-50">
                  {stats.completed}/{stats.total}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-1.5 flex justify-between text-xs text-slate-500 dark:text-zinc-400">
              <span>Overall Roadmap Progress</span>
              <span className="font-semibold text-slate-900 dark:text-zinc-100">
                {stats.pct}%
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 via-blue-500 to-teal-400"
                initial={{ width: 0 }}
                animate={{ width: `${stats.pct}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
          </div>
        </div>

        {/* Built-in Focus Sprint Timer */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-[#111114]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-teal-500" />
              <span className="text-sm font-semibold text-slate-900 dark:text-zinc-50">
                Focus Sprint
              </span>
            </div>
            <span className="rounded-full bg-teal-500/10 px-2 py-0.5 text-[11px] font-medium text-teal-600 dark:text-teal-400">
              25m Deep Work
            </span>
          </div>

          <p className="my-3 text-center font-mono text-3xl font-bold tracking-wider text-slate-900 dark:text-zinc-50">
            {mins}:{secs}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-500"
            >
              {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {timerRunning ? "Pause" : "Start Sprint"}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(25 * 60);
              }}
              aria-label="Reset timer"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter problems or patterns..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-zinc-800 dark:bg-[#111114]">
          {["All", "Easy", "Medium", "Hard"].map((d) => (
            <button
              key={d}
              onClick={() => setDiffFilter(d)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                diffFilter === d
                  ? "bg-violet-600 text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Pattern Accordions */}
      <div className="space-y-4">
        {DSA_PATTERNS.map((pattern, idx) => {
          const filteredProblems = pattern.problems.filter((p) => {
            const matchesDiff = diffFilter === "All" || p.difficulty === diffFilter;
            const matchesSearch =
              !search.trim() ||
              p.title.toLowerCase().includes(search.toLowerCase()) ||
              pattern.name.toLowerCase().includes(search.toLowerCase());
            return matchesDiff && matchesSearch;
          });

          if (filteredProblems.length === 0) return null;

          const doneCount = pattern.problems.filter((p) =>
            solvedIds.includes(p.id)
          ).length;
          const pct = Math.round((doneCount / pattern.problems.length) * 100);
          const isOpen = expandedId === pattern.id;

          return (
            <motion.div
              key={pattern.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-[#111114]"
            >
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? null : pattern.id)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-slate-50/70 dark:hover:bg-zinc-900/50"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: pattern.color }}
                  />
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50">
                      {pattern.name}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      {pattern.tagline}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="hidden sm:block w-32">
                    <div className="mb-1 flex justify-between text-[11px] text-slate-500 dark:text-zinc-400">
                      <span>
                        {doneCount}/{pattern.problems.length}
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: pattern.color,
                        }}
                      />
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="border-t border-slate-100 dark:border-zinc-800"
                  >
                    <ul className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                      {filteredProblems.map((prob) => {
                        const isDone = solvedIds.includes(prob.id);
                        return (
                          <li
                            key={prob.id}
                            className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
                          >
                            <div className="flex items-center gap-3">
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.85 }}
                                onClick={() => toggleSolved(prob, pattern.name)}
                                className="text-slate-400 hover:text-violet-600 dark:text-zinc-500 dark:hover:text-violet-400"
                                aria-label={`Mark ${prob.title} as solved`}
                              >
                                {isDone ? (
                                  <CheckCircle2 className="h-5 w-5 text-teal-500" />
                                ) : (
                                  <Circle className="h-5 w-5" />
                                )}
                              </motion.button>
                              <span
                                className={`font-medium ${
                                  isDone
                                    ? "line-through text-slate-400 dark:text-zinc-500"
                                    : "text-slate-800 dark:text-zinc-100"
                                }`}
                              >
                                {prob.title}
                              </span>
                            </div>

                            <div className="flex items-center gap-3">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                  DIFFICULTY_BADGE[prob.difficulty]
                                }`}
                              >
                                {prob.difficulty}
                              </span>
                              <a
                                href={prob.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 hover:underline dark:text-violet-400"
                              >
                                Solve <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
