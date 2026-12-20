import React from "react";
import { useNavigate } from "react-router-dom";
import { Sun, Moon, ShieldCheck, LogOut } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useGrindMap } from "../context/GrindMapContext";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { profile: authProfile, signOut, updateUserProfile } = useAuth();
  const { dailyGoal, setDailyGoal } = useGrindMap();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
          Appearance, daily targets, privacy, and Supabase account session.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">
          Appearance
        </h2>
        <div className="mt-3 flex gap-3">
          <button
            onClick={() => setTheme("dark")}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold ${
              theme === "dark"
                ? "border-violet-600 bg-violet-600/10 text-violet-400"
                : "border-slate-200 text-slate-600 dark:border-zinc-800 dark:text-zinc-400"
            }`}
          >
            <Moon className="h-4 w-4" /> Dark Mode
          </button>
          <button
            onClick={() => setTheme("light")}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold ${
              theme === "light"
                ? "border-violet-600 bg-violet-600/10 text-violet-600"
                : "border-slate-200 text-slate-600 dark:border-zinc-800 dark:text-zinc-400"
            }`}
          >
            <Sun className="h-4 w-4" /> Light Mode
          </button>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-zinc-200">
            Daily Problem Target
          </label>
          <input
            type="number"
            min="1"
            max="25"
            value={dailyGoal}
            onChange={(e) => setDailyGoal(Math.max(1, Number(e.target.value) || 1))}
            className="w-32 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-zinc-200">
            Profile Visibility
          </label>
          <select
            value={authProfile?.visibility || "public"}
            onChange={(e) =>
              updateUserProfile({
                fullName: authProfile?.fullName || "",
                username: authProfile?.username || "",
                bio: authProfile?.bio || "",
                visibility: e.target.value,
              })
            }
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <option value="public">Public (Visible on Leaderboard)</option>
            <option value="friends">Friends Only</option>
            <option value="private">Private</option>
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 text-teal-500" />
            <div className="text-xs text-slate-600 dark:text-zinc-300">
              <p className="font-semibold text-slate-900 dark:text-zinc-100">
                Supabase Authentication Active
              </p>
              <p className="mt-1">
                Signed in as <strong>{authProfile?.email}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-500/20 dark:text-rose-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
