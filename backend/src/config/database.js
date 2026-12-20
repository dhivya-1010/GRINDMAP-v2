/**
 * Database Configuration
 * Supabase PostgreSQL connection verification using supabaseAdmin
 */
import dotenv from "dotenv";
dotenv.config();

import { supabaseAdmin } from "./supabase.js";

export async function initializeDatabase() {
  const { error } = await supabaseAdmin
    .from("profiles")
    .select("id", { count: "exact", head: true });

  if (error) {
    console.error("❌ Supabase PostgreSQL connection error:", error.message);
    throw error;
  }

  console.log("✅ Connected to Supabase PostgreSQL");
}

export default supabaseAdmin;
