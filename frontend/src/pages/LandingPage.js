import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Orbit,
  Dna,
  Network,
  Bot,
  TrendingUp,
  Swords,
  ArrowRight,
  Sun,
  Moon,
  Sparkles,
  Code2,
  Layers,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

const FEATURES = [
  {
    icon: Orbit,
    title: "Developer Universe",
    desc: "Solved problems ignite stars; skills form orbiting planets you can inspect in real time.",
    accent: "text-violet-500 bg-violet-500/10",
  },
  {
    icon: Dna,
    title: "Developer DNA & Twin",
    desc: "Transparent 5-dimension scoring across Technical, Problem-Solving, Consistency, Learning, and Projects.",
    accent: "text-blue-500 bg-blue-500/10",
  },
  {
    icon: Network,
    title: "Skill Intelligence Map",
    desc: "Navigate prerequisite DSA tracks from Arrays and Trees to Shortest Path and Dynamic Programming.",
    accent: "text-teal-500 bg-teal-500/10",
  },
  {
    icon: TrendingUp,
    title: "Future Me Simulator",
    desc: "Model estimated 4-to-24-week skill trajectories based on your real baseline and weekly hours.",
    accent: "text-indigo-500 bg-indigo-500/10",
  },
  {
    icon: Bot,
    title: "AI Developer Assistant",
    desc: "Context-aware coaching for weekly plans, weak topics, and interview preparation.",
    accent: "text-purple-500 bg-purple-500/10",
  },
  {
    icon: Swords,
    title: "Developer Arena",
    desc: "Consistency-weighted rankings and weekly challenges across GitHub, LeetCode, and Codeforces.",
    accent: "text-pink-500 bg-pink-500/10",
  },
];

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#06060b] dark:text-zinc-50 overflow-x-hidden">
      {/* Ambient Cosmic Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-violet-600/15 blur-3xl" />
        <div className="absolute top-1/3 right-1/4 h-80 w-80 rounded-full bg-teal-500/10 blur-3xl" />
      </div>

      {/* Navbar */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm">
            <Code2 className="h-5 w-5" />
          </div>
          <span className="text-base font-bold tracking-tight">
            GrindMap <span className="text-violet-600 dark:text-violet-400">3.0</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white/80 text-slate-600 backdrop-blur hover:bg-slate-100 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-violet-600" />
            )}
          </button>

          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
            >
              Open Workspace <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl border border-slate-200 bg-white/80 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
              >
                Get Started <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 pb-20 pt-10 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-6"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-600 dark:text-violet-400">
            <Sparkles className="h-3.5 w-3.5" /> The Developer Universe
          </span>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-[1.1]">
            Your Code.{" "}
            <span className="bg-gradient-to-r from-violet-500 via-blue-500 to-teal-400 bg-clip-text text-transparent">
              Your Universe.
            </span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-zinc-400">
            Connect GitHub, LeetCode, and Codeforces into one living intelligence
            system. Track your 5-dimension Developer DNA, unlock skill constellations,
            and simulate your coding trajectory.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to={isAuthenticated ? "/universe" : "/signup"}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-500"
            >
              {isAuthenticated ? "Enter Your Universe" : "Launch Your Universe"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to={isAuthenticated ? "/dsa-patterns" : "/login"}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <Layers className="h-4 w-4 text-teal-500" />
              {isAuthenticated ? "DSA Pattern Roadmap" : "Sign In"}
            </Link>
          </div>
        </motion.div>

        {/* Interactive Animated Orbital Preview */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative flex h-[380px] items-center justify-center rounded-3xl border border-slate-200/80 bg-white/70 p-6 shadow-xl backdrop-blur-xl dark:border-zinc-800 dark:bg-[#0c0c14]/90"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
            className="absolute h-72 w-72 rounded-full border border-dashed border-violet-500/30"
          >
            <div className="absolute -top-2.5 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full bg-violet-500 shadow-lg shadow-violet-500/50" />
            <div className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-teal-400 shadow-lg shadow-teal-400/50" />
          </motion.div>

          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
            className="absolute h-48 w-48 rounded-full border border-blue-500/30"
          >
            <div className="absolute top-1/2 -right-2 h-4 w-4 -translate-y-1/2 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50" />
          </motion.div>

          <div className="relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-2xl shadow-violet-600/40">
            <Orbit className="h-7 w-7" />
            <span className="mt-1 text-[10px] font-bold tracking-wider uppercase">
              DNA Core
            </span>
          </div>
        </motion.div>
      </section>

      {/* Bento Feature Grid */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-24">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Built for Consistent Engineering Growth
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
            Every metric is backed by real synced activity — zero fabricated progress.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, idx) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                whileHover={{ y: -3 }}
                className="rounded-2xl border border-slate-200 bg-white/85 p-6 shadow-sm backdrop-blur dark:border-zinc-800 dark:bg-[#111114]/90"
              >
                <div
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${f.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-zinc-50">
                  {f.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                  {f.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
