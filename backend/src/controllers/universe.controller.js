import { supabaseAdmin } from "../config/supabase.js";
import { PlatformModel } from "../models/platform.model.js";
import { ActivityModel } from "../models/activity.model.js";
import { StreakModel } from "../models/streak.model.js";
import {
  computeDeveloperDna,
  buildDeveloperUniverse,
  buildSkillIntelligence,
  generateMissions,
  simulateFutureGrowth,
} from "../services/universe.service.js";
import { runDeveloperAssistant } from "../services/aiAssistant.service.js";

async function loadUserContext(userId) {
  const [platforms, activities, streak] = await Promise.all([
    PlatformModel.findByUserId(userId),
    ActivityModel.findByUserId(userId),
    StreakModel.findByUserId(userId),
  ]);

  let savedMissions = [];
  try {
    const { data, error } = await supabaseAdmin
      .from("developer_missions")
      .select("mission_key, status, completed_at")
      .eq("user_id", userId);
    if (!error && Array.isArray(data)) savedMissions = data;
  } catch {
    // Table optional until migration 0002 is applied
  }

  return { platforms, activities, streak, savedMissions };
}

export async function getUniverseOverview(req, res) {
  try {
    const userId = req.user.id;
    const { platforms, activities, streak, savedMissions } =
      await loadUserContext(userId);

    const dna = computeDeveloperDna({ platforms, activities, streak });
    const universe = buildDeveloperUniverse({ platforms, streak, dna });
    const skills = buildSkillIntelligence({ platforms });
    const missions = generateMissions({ platforms, streak, savedMissions });

    return res.json({
      dna,
      universe,
      skills,
      missions,
      growth: {
        measured: {
          currentStreak: streak?.current_streak || 0,
          longestStreak: streak?.longest_streak || 0,
          connectedPlatforms: platforms.length,
          completedMissions: missions.filter((m) => m.status === "completed").length,
        },
        insight: dna.insufficientData
          ? "Connect GitHub, LeetCode, or Codeforces to unlock evidence-based growth insights."
          : `Strongest dimension: ${dna.strengths[0] || "N/A"}. Next high-leverage focus: ${dna.weaknesses[0] || "Consistency"}.`,
      },
    });
  } catch (error) {
    console.error("getUniverseOverview error:", error);
    return res.status(500).json({ error: "Failed to load Developer Universe" });
  }
}

export async function postSimulateFuture(req, res) {
  try {
    const userId = req.user.id;
    const { scenario, weeks, hoursPerWeek } = req.body || {};
    const { platforms, activities, streak } = await loadUserContext(userId);
    const dna = computeDeveloperDna({ platforms, activities, streak });
    const simulation = simulateFutureGrowth({ dna, scenario, weeks, hoursPerWeek });
    return res.json(simulation);
  } catch (error) {
    console.error("postSimulateFuture error:", error);
    return res.status(500).json({ error: "Failed to run simulator" });
  }
}

export async function postAssistantMessage(req, res) {
  try {
    const userId = req.user.id;
    const prompt = String(req.body?.prompt || "").trim();

    if (!prompt || prompt.length > 1000) {
      return res
        .status(400)
        .json({ error: "Prompt is required (max 1000 characters)" });
    }

    const { platforms, activities, streak } = await loadUserContext(userId);
    const dna = computeDeveloperDna({ platforms, activities, streak });
    const result = await runDeveloperAssistant({ prompt, dna, platforms, streak });
    return res.json(result);
  } catch (error) {
    console.error("postAssistantMessage error:", error);
    return res.status(500).json({ error: "Assistant request failed" });
  }
}

export async function updateMissionStatus(req, res) {
  try {
    const userId = req.user.id;
    const { missionKey } = req.params;
    const { status, title, skillCategory, difficulty, rewardXp } = req.body || {};

    if (!["available", "in_progress", "completed"].includes(status)) {
      return res.status(400).json({ error: "Invalid mission status" });
    }

    try {
      const { data, error } = await supabaseAdmin
        .from("developer_missions")
        .upsert(
          {
            user_id: userId,
            mission_key: missionKey,
            title: title || missionKey,
            skill_category: skillCategory || "General",
            difficulty: difficulty || "Medium",
            status,
            reward_xp: rewardXp || 50,
            completed_at: status === "completed" ? new Date().toISOString() : null,
          },
          { onConflict: "user_id,mission_key" }
        )
        .select()
        .single();

      if (!error) {
        return res.json({ persisted: true, mission: data });
      }
    } catch {
      // Fallback if 0002 migration hasn't been executed yet
    }

    return res.json({
      persisted: false,
      mission: { mission_key: missionKey, status },
    });
  } catch (error) {
    console.error("updateMissionStatus error:", error);
    return res.status(500).json({ error: "Failed to update mission" });
  }
}
