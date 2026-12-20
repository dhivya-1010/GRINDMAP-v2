import { supabaseAdmin } from "../config/supabase.js";

export const UserModel = {
  async findByEmail(email) {
    const { data, error } = await supabaseAdmin
      .from("profiles")
      .select("id, email, created_at")
      .eq("email", email.toLowerCase().trim())
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async findById(id) {
    const { data, error } = await supabaseAdmin
      .from("profiles")
      .select("id, email, created_at")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    return data;
  },
};
