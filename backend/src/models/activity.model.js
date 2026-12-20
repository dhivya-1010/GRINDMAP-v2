import { supabaseAdmin } from "../config/supabase.js";

export const ActivityModel = {
  async findByUserId(userId, limit = 365) {
    const { data, error } = await supabaseAdmin
      .from("activities")
      .select("id, user_id, activity_date, problems_solved, daily_goal, platform_breakdown, updated_at")
      .eq("user_id", userId)
      .order("activity_date", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  },

  async upsert(userId, activityDate, problemsSolved, dailyGoal = 1, platformBreakdown = {}) {
    const { data, error } = await supabaseAdmin
      .from("activities")
      .upsert(
        {
          user_id: userId,
          activity_date: activityDate,
          problems_solved: problemsSolved,
          daily_goal: dailyGoal,
          platform_breakdown: platformBreakdown,
        },
        { onConflict: "user_id,activity_date" }
      )
      .select("id, user_id, activity_date, problems_solved, daily_goal, platform_breakdown, updated_at")
      .single();

    if (error) throw error;
    return data;
  },
};
