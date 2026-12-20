import React, { useEffect, useState } from "react";
import { Check, User, Loader2, AlertCircle, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useGrindMap } from "../context/GrindMapContext";

export default function ProfilePage() {
  const { profile: authProfile, updateUserProfile } = useAuth();
  const { totalSolved, streak } = useGrindMap();

  const [form, setForm] = useState({
    fullName: authProfile?.fullName || "",
    username: authProfile?.username || "",
    bio: authProfile?.bio || "",
    visibility: authProfile?.visibility || "public",
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authProfile) {
      setForm({
        fullName: authProfile.fullName || "",
        username: authProfile.username || "",
        bio: authProfile.bio || "",
        visibility: authProfile.visibility || "public",
      });
    }
  }, [authProfile]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSavedMsg(false);

    if (!form.fullName.trim()) {
      setError("Full name cannot be empty.");
      return;
    }

    setSaving(true);
    const { error: updateErr } = await updateUserProfile(form);
    setSaving(false);

    if (updateErr) {
      setError(updateErr.message || "Failed to update profile.");
      return;
    }

    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
          Developer Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
          Manage your authenticated Supabase profile and public handle.
        </p>
      </div>

      <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-600 text-xl font-bold text-white">
          <User className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50">
            {authProfile?.fullName || "Developer"}
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            @{authProfile?.username} • {totalSolved} solved • {streak.count || 0}d streak
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-zinc-400">
            <Mail className="h-3.5 w-3.5" /> {authProfile?.email}
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-400">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-[#111114]"
      >
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-zinc-300">
            Email (Managed by Supabase Auth)
          </label>
          <input
            type="email"
            value={authProfile?.email || ""}
            disabled
            className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-zinc-300">
            Full Name
          </label>
          <input
            type="text"
            value={form.fullName}
            onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-zinc-300">
            Username / Handle
          </label>
          <input
            type="text"
            value={form.username}
            onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-zinc-300">
            Bio
          </label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {saving ? "Saving..." : "Save Profile"}
          </button>
          {savedMsg && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-600 dark:text-teal-400">
              <Check className="h-3.5 w-3.5" /> Saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
