import { supabaseAdmin } from "../config/supabase.js";

export const PlatformModel = {
  async findByUserId(userId) {
    const { data, error } = await supabaseAdmin
      .from("platforms")
      .select("id, user_id, platform_name, username, stats, last_fetched_at, updated_at")
      .eq("user_id", userId)
      .order("platform_name", { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async upsert(userId, platformName, username, stats = {}) {
    const { data, error } = await supabaseAdmin
      .from("platforms")
      .upsert(
        {
          user_id: userId,
          platform_name: platformName.toLowerCase().trim(),
          username: username.trim(),
          stats,
          last_fetched_at: new Date().toISOString(),
        },
        { onConflict: "user_id,platform_name" }
      )
      .select("id, user_id, platform_name, username, stats, last_fetched_at, updated_at")
      .single();

    if (error) throw error;
    return data;
  },
};
