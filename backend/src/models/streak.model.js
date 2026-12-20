import { supabaseAdmin } from "../config/supabase.js";

export const StreakModel = {
  async findByUserId(userId) {
    const { data, error } = await supabaseAdmin
      .from("streaks")
      .select("id, user_id, current_streak, longest_streak, last_activity_date, updated_at")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async upsert(userId, currentStreak, longestStreak, lastActivityDate) {
    const existing = await this.findByUserId(userId);
    const nextLongest = Math.max(existing?.longest_streak || 0, longestStreak || 0);

    const { data, error } = await supabaseAdmin
      .from("streaks")
      .upsert(
        {
          user_id: userId,
          current_streak: currentStreak,
          longest_streak: nextLongest,
          last_activity_date: lastActivityDate,
        },
        { onConflict: "user_id" }
      )
      .select("id, user_id, current_streak, longest_streak, last_activity_date, updated_at")
      .single();

    if (error) throw error;
    return data;
  },
};
