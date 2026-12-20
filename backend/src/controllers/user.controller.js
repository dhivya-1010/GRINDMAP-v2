import { supabaseAdmin } from "../config/supabase.js";
import { UserModel } from "../models/user.model.js";
import { PlatformModel } from "../models/platform.model.js";
import { ActivityModel } from "../models/activity.model.js";
import { StreakModel } from "../models/streak.model.js";

export async function getUserData(req, res) {
  try {
    const userId = req.user.id;
    const [profile, platforms, activities, streak] = await Promise.all([
      UserModel.findById(userId),
      PlatformModel.findByUserId(userId),
      ActivityModel.findByUserId(userId),
      StreakModel.findByUserId(userId),
    ]);

    return res.json({ profile, platforms, activities, streak });
  } catch (error) {
    console.error("getUserData error:", error);
    return res.status(500).json({ error: "Failed to fetch user data" });
  }
}

export async function upsertPlatform(req, res) {
  try {
    const userId = req.user.id;
    const { platformName, username, stats } = req.body;

    if (!platformName || !username) {
      return res
        .status(400)
        .json({ error: "platformName and username are required" });
    }

    const platform = await PlatformModel.upsert(
      userId,
      platformName,
      username,
      stats || {}
    );
    return res.json({ platform });
  } catch (error) {
    console.error("upsertPlatform error:", error);
    return res.status(500).json({ error: "Failed to save platform data" });
  }
}

export async function upsertActivity(req, res) {
  try {
    const userId = req.user.id;
    const { activityDate, problemsSolved, dailyGoal, platformBreakdown } = req.body;

    if (!activityDate) {
      return res.status(400).json({ error: "activityDate is required" });
    }

    const activity = await ActivityModel.upsert(
      userId,
      activityDate,
      problemsSolved ?? 0,
      dailyGoal ?? 1,
      platformBreakdown || {}
    );
    return res.json({ activity });
  } catch (error) {
    console.error("upsertActivity error:", error);
    return res.status(500).json({ error: "Failed to save activity" });
  }
}

export async function upsertStreak(req, res) {
  try {
    const userId = req.user.id;
    const { currentStreak, longestStreak, lastActivityDate } = req.body;

    const streak = await StreakModel.upsert(
      userId,
      currentStreak ?? 0,
      longestStreak ?? currentStreak ?? 0,
      lastActivityDate || null
    );
    return res.json({ streak });
  } catch (error) {
    console.error("upsertStreak error:", error);
    return res.status(500).json({ error: "Failed to save streak" });
  }
}

export async function getLeaderboard(req, res) {
  try {
    const [{ data: profiles }, { data: streaks }, { data: platforms }] =
      await Promise.all([
        supabaseAdmin.from("profiles").select("id, email, created_at"),
        supabaseAdmin.from("streaks").select("user_id, current_streak, longest_streak"),
        supabaseAdmin.from("platforms").select("user_id, platform_name, username, stats"),
      ]);

    const streakMap = new Map((streaks || []).map((s) => [s.user_id, s]));
    const platMap = new Map();
    (platforms || []).forEach((p) => {
      if (!platMap.has(p.user_id)) platMap.set(p.user_id, {});
      platMap.get(p.user_id)[p.platform_name] = p;
    });

    const rows = (profiles || []).map((prof) => {
      const handle = prof.email ? prof.email.split("@")[0] : "developer";
      const userStreak = streakMap.get(prof.id);
      const userPlats = platMap.get(prof.id) || {};
      const lcSolved = userPlats.leetcode?.stats?.totalSolved || 0;
      const cfSolved = userPlats.codeforces?.stats?.solved || 0;
      const ghEvents = userPlats.github?.stats?.recentActivityCount || 0;

      return {
        id: prof.id,
        name: handle,
        handle,
        totalSolved: lcSolved + cfSolved,
        streak: userStreak?.current_streak || 0,
        longestStreak: userStreak?.longest_streak || 0,
        githubEvents: ghEvents,
        connectedPlatforms: Object.keys(userPlats),
        isCurrentUser: prof.id === req.user.id,
      };
    });

    return res.json({ users: rows });
  } catch (error) {
    console.error("getLeaderboard error:", error);
    return res.status(500).json({ error: "Failed to fetch leaderboard" });
  }
}
