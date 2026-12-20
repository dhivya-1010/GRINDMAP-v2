import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { notificationService } from "../services/notificationService";
import { useAuth } from "./AuthContext";
import { supabase } from "../supabaseClient";

const GrindMapContext = createContext();

const API_BASE_URL =
  process.env.REACT_APP_API_URL ||
  (typeof window !== "undefined" &&
  (window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1")
    ? "http://localhost:3001"
    : "");

const DEFAULT_GOALS = [];

const DEFAULT_PROFILE = {
  displayName: "Developer",
  username: "developer",
  bio: "Building consistent coding habits across GitHub, LeetCode, and Codeforces.",
  visibility: "public",
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function GrindMapProvider({ children }) {
  const { session, profile: authProfile, loading: authLoading } = useAuth();
  const accessToken = session?.access_token || null;
  const authUserId = session?.user?.id || null;

  const [usernames, setUsernames] = useState(() =>
    readJson("usernames", { github: "", leetcode: "", codeforces: "" })
  );
  const [platformData, setPlatformData] = useState(() =>
    readJson("platformData", {})
  );
  const [streak, setStreak] = useState(() =>
    readJson("grindmapStreak", { count: 0, longest: 0, lastDate: null })
  );
  const [dailyGoal, setDailyGoal] = useState(() => {
    const saved = Number(localStorage.getItem("dailyGoal"));
    return Number.isFinite(saved) && saved > 0 ? saved : 3;
  });
  const [goals, setGoals] = useState(() =>
    readJson("grindmapGoals", DEFAULT_GOALS)
  );
  const [activities, setActivities] = useState(() =>
    readJson("grindmapActivities", [])
  );
  const [profile, setProfile] = useState(() =>
    readJson("grindmapProfile", DEFAULT_PROFILE)
  );
  const [syncStatus, setSyncStatus] = useState({
    github: { loading: false, error: null, lastSynced: null },
    leetcode: { loading: false, error: null, lastSynced: null },
    codeforces: { loading: false, error: null, lastSynced: null },
  });

  useEffect(() => {
    localStorage.setItem("usernames", JSON.stringify(usernames));
  }, [usernames]);

  useEffect(() => {
    localStorage.setItem("platformData", JSON.stringify(platformData));
  }, [platformData]);

  useEffect(() => {
    localStorage.setItem("grindmapStreak", JSON.stringify(streak));
  }, [streak]);

  useEffect(() => {
    localStorage.setItem("dailyGoal", String(dailyGoal));
  }, [dailyGoal]);

  useEffect(() => {
    localStorage.setItem("grindmapGoals", JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem("grindmapActivities", JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem("grindmapProfile", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    if (authLoading) return;

    if (!authUserId) {
      setUsernames({ github: "", leetcode: "", codeforces: "" });
      setPlatformData({});
      setStreak({ count: 0, longest: 0, lastDate: null });
      setActivities([]);
      localStorage.removeItem("usernames");
      localStorage.removeItem("platformData");
      localStorage.removeItem("grindmapStreak");
      localStorage.removeItem("grindmapActivities");
      return;
    }

    const hydrateFromSupabase = async () => {
      if (supabase) {
        const [{ data: platRows }, { data: streakRow }] = await Promise.all([
          supabase
            .from("platforms")
            .select("platform_name, username, stats, last_fetched_at")
            .eq("user_id", authUserId),
          supabase
            .from("streaks")
            .select("current_streak, longest_streak, last_activity_date")
            .eq("user_id", authUserId)
            .maybeSingle(),
        ]);

        if (Array.isArray(platRows) && platRows.length > 0) {
          const nextUsernames = { github: "", leetcode: "", codeforces: "" };
          const nextPlatformData = {};
          platRows.forEach((p) => {
            nextUsernames[p.platform_name] = p.username || "";
            if (p.stats && Object.keys(p.stats).length > 0) {
              nextPlatformData[p.platform_name] = p.stats;
              if (p.platform_name === "github" && p.stats.heatmap) {
                nextPlatformData.heatmap = p.stats.heatmap;
              }
            }
          });
          setUsernames((prev) => ({ ...prev, ...nextUsernames }));
          setPlatformData((prev) => ({ ...prev, ...nextPlatformData }));
        }

        if (streakRow) {
          setStreak({
            count: streakRow.current_streak || 0,
            longest: streakRow.longest_streak || 0,
            lastDate: streakRow.last_activity_date || null,
          });
        }
        return;
      }

      if (!accessToken) return;
      fetch(`${API_BASE_URL}/api/users/data`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!data) return;
          if (Array.isArray(data.platforms) && data.platforms.length > 0) {
            const nextUsernames = { github: "", leetcode: "", codeforces: "" };
            const nextPlatformData = {};
            data.platforms.forEach((p) => {
              nextUsernames[p.platform_name] = p.username || "";
              if (p.stats) {
                nextPlatformData[p.platform_name] = p.stats;
                if (p.platform_name === "github" && p.stats.heatmap) {
                  nextPlatformData.heatmap = p.stats.heatmap;
                }
              }
            });
            setUsernames((prev) => ({ ...prev, ...nextUsernames }));
            setPlatformData((prev) => ({ ...prev, ...nextPlatformData }));
          }
          if (data.streak) {
            setStreak({
              count: data.streak.current_streak || 0,
              longest: data.streak.longest_streak || 0,
              lastDate: data.streak.last_activity_date || null,
            });
          }
        })
        .catch(() => {});
    };

    hydrateFromSupabase();
  }, [authLoading, accessToken, authUserId]);

  const logActivity = useCallback((entry) => {
    setActivities((prev) => [
      {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        ...entry,
      },
      ...prev.slice(0, 49),
    ]);
  }, []);

  const syncSinglePlatform = useCallback(
    async (platformKey, usernameValue) => {
      const targetUser = (usernameValue ?? usernames[platformKey] ?? "").trim();
      if (!targetUser) {
        setSyncStatus((prev) => ({
          ...prev,
          [platformKey]: {
            loading: false,
            error: `Please enter a ${platformKey} username first.`,
            lastSynced: prev[platformKey]?.lastSynced || null,
          },
        }));
        return { success: false, error: "Username required" };
      }

      setSyncStatus((prev) => ({
        ...prev,
        [platformKey]: {
          loading: true,
          error: null,
          lastSynced: prev[platformKey]?.lastSynced || null,
        },
      }));

      // Save entered username directly to Supabase immediately so it persists even if scraping fails or backend sleeps
      if (supabase && authUserId) {
        supabase
          .from("platforms")
          .upsert(
            {
              user_id: authUserId,
              platform_name: platformKey,
              username: targetUser,
              stats: platformData[platformKey] || {},
            },
            { onConflict: "user_id,platform_name" }
          )
          .then(() => {});
      }

      try {
        const res = await fetch(`${API_BASE_URL}/api/scrape`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ platform: platformKey, username: targetUser }),
        });

        const body = await res.json();
        if (!res.ok || !body.data) {
          const msg = body.error || `Failed to sync ${platformKey}`;
          setSyncStatus((prev) => ({
            ...prev,
            [platformKey]: {
              loading: false,
              error: msg,
              lastSynced: prev[platformKey]?.lastSynced || null,
            },
          }));
          return { success: false, error: msg };
        }

        const syncedAt = new Date().toISOString();
        setPlatformData((prev) => {
          const updated = {
            ...prev,
            [platformKey]: body.data,
            lastSyncedAt: syncedAt,
          };
          if (platformKey === "github" && Array.isArray(body.data.heatmap)) {
            updated.heatmap = body.data.heatmap;
          }
          return updated;
        });

        setSyncStatus((prev) => ({
          ...prev,
          [platformKey]: { loading: false, error: null, lastSynced: syncedAt },
        }));

        logActivity({
          type: "sync",
          platform: platformKey,
          title: `Synced ${platformKey} (@${targetUser})`,
          detail:
            platformKey === "leetcode"
              ? `${body.data.totalSolved} problems solved`
              : platformKey === "codeforces"
                ? `Rating ${body.data.rating} • ${body.data.solved} solved`
                : `${body.data.publicRepos} public repos • ${body.data.recentActivityCount} recent events`,
        });

        if (supabase && authUserId) {
          await supabase.from("platforms").upsert(
            {
              user_id: authUserId,
              platform_name: platformKey,
              username: targetUser,
              stats: body.data,
              last_fetched_at: syncedAt,
            },
            { onConflict: "user_id,platform_name" }
          );
        }

        if (accessToken) {
          fetch(`${API_BASE_URL}/api/users/platforms`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
              platformName: platformKey,
              username: targetUser,
              stats: body.data,
            }),
          }).catch(() => {});
        }

        return { success: true, data: body.data };
      } catch (err) {
        const msg = "Backend unreachable. Ensure Express server is running on port 3001.";
        setSyncStatus((prev) => ({
          ...prev,
          [platformKey]: {
            loading: false,
            error: msg,
            lastSynced: prev[platformKey]?.lastSynced || null,
          },
        }));
        return { success: false, error: msg };
      }
    },
    [usernames, logActivity, accessToken, authUserId, platformData]
  );

  const syncAllPlatforms = useCallback(
    async (customUsernames) => {
      const targetNames = customUsernames || usernames;
      if (customUsernames) setUsernames(customUsernames);

      const keys = ["github", "leetcode", "codeforces"].filter((k) =>
        targetNames[k]?.trim()
      );
      if (keys.length === 0) return [];

      const results = await Promise.all(
        keys.map((k) => syncSinglePlatform(k, targetNames[k]))
      );

      const anySuccess = results.some((r) => r.success);
      if (anySuccess) {
        const today = new Date().toISOString().split("T")[0];
        const yesterday = new Date(Date.now() - 86400000)
          .toISOString()
          .split("T")[0];

        setStreak((prev) => {
          let nextCount = prev.count || 0;
          let nextLongest = prev.longest || 0;

          if (prev.lastDate && prev.count > 0) {
            const diffDays = Math.floor(
              (new Date(today) - new Date(prev.lastDate)) / 86400000
            );
            if (diffDays > 1) {
              const sentDate = localStorage.getItem("streakBrokenNotificationSent");
              if (sentDate !== today && authProfile?.email) {
                notificationService.checkAndNotifyStreakBreak(
                  prev,
                  true,
                  authProfile
                );
              }
              nextCount = 1;
            } else if (prev.lastDate === yesterday) {
              nextCount = prev.count + 1;
            }
          } else {
            nextCount = 1;
          }

          nextLongest = Math.max(nextLongest, nextCount);
          const nextStreak = {
            count: nextCount,
            longest: nextLongest,
            lastDate: today,
          };

          if (accessToken) {
            fetch(`${API_BASE_URL}/api/users/streak`, {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
              },
              body: JSON.stringify({
                currentStreak: nextStreak.count,
                longestStreak: nextStreak.longest,
                lastActivityDate: nextStreak.lastDate,
              }),
            }).catch(() => {});
          }

          return nextStreak;
        });
      }

      return results;
    },
    [usernames, syncSinglePlatform, accessToken, authProfile]
  );

  const addGoal = (goalInput) => {
    const newGoal = {
      id: `goal-${Date.now()}`,
      title: goalInput.title.trim(),
      category: goalInput.category || "DSA",
      current: Number(goalInput.current) || 0,
      target: Math.max(1, Number(goalInput.target) || 10),
      deadline: goalInput.deadline || "",
      completed: false,
      isSample: false,
    };
    setGoals((prev) => [newGoal, ...prev]);
    logActivity({ type: "goal", title: `Created goal: ${newGoal.title}` });
  };

  const updateGoal = (id, updates) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const merged = { ...g, ...updates, isSample: false };
        if (merged.current >= merged.target) merged.completed = true;
        return merged;
      })
    );
  };

  const deleteGoal = (id) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const toggleGoalComplete = (id) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const completed = !g.completed;
        if (completed) {
          logActivity({ type: "goal", title: `Completed goal: ${g.title}` });
        }
        return {
          ...g,
          completed,
          current: completed ? g.target : g.current,
          isSample: false,
        };
      })
    );
  };

  const totalSolved =
    (platformData.leetcode?.totalSolved || 0) +
    (platformData.codeforces?.solved || 0);

  const hasRealPlatformData = Boolean(
    platformData.github || platformData.leetcode || platformData.codeforces
  );

  // Build real 7-day activity series from GitHub heatmap + logged app activities
  const weeklyActivity = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(Date.now() - (6 - idx) * 86400000);
    const iso = d.toISOString().slice(0, 10);
    const dayLabel = d.toLocaleDateString(undefined, { weekday: "short" });
    const ghCount =
      platformData.heatmap?.find((item) => item.date === iso)?.count || 0;
    const appActions = activities.filter(
      (a) => a.timestamp && a.timestamp.slice(0, 10) === iso
    ).length;
    return {
      day: dayLabel,
      date: iso,
      events: ghCount,
      actions: appActions,
    };
  });

  const exportProgressSnapshot = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      usernames,
      platformData,
      streak,
      dailyGoal,
      goals,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `grindmap-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <GrindMapContext.Provider
      value={{
        usernames,
        setUsernames,
        platformData,
        syncStatus,
        streak,
        dailyGoal,
        setDailyGoal,
        goals,
        addGoal,
        updateGoal,
        deleteGoal,
        toggleGoalComplete,
        activities,
        logActivity,
        profile: authProfile
          ? {
              ...profile,
              displayName: authProfile.fullName || profile.displayName,
              username: authProfile.username || profile.username,
              bio: authProfile.bio || profile.bio,
            }
          : profile,
        setProfile,
        syncSinglePlatform,
        syncAllPlatforms,
        totalSolved,
        hasRealPlatformData,
        weeklyActivity,
        exportProgressSnapshot,
      }}
    >
      {children}
    </GrindMapContext.Provider>
  );
}

export function useGrindMap() {
  const ctx = useContext(GrindMapContext);
  if (!ctx) {
    throw new Error("useGrindMap must be used within a GrindMapProvider");
  }
  return ctx;
}
