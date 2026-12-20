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
