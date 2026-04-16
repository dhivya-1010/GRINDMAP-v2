/**
 * Database Configuration
 * PostgreSQL connection setup using pg library
 */

import pkg from "pg";
import dotenv from "dotenv";

// ✅ LOAD ENV FILE (CRITICAL FIX)
dotenv.config();

const { Pool } = pkg;

// 🔍 Debug (remove later)
console.log("ENV PASSWORD:", process.env.DB_PASSWORD);

// Database configuration
const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "grindmap",
  password: process.env.DB_PASSWORD, // ❗ MUST come from .env
  port: process.env.DB_PORT || 5432,
});

// Test database connection
pool.on("connect", () => {
  console.log("✅ Connected to PostgreSQL database");
});

pool.on("error", (err) => {
  console.error("❌ Unexpected database error:", err);
  process.exit(-1);
});

// Create tables if they don't exist
export async function initializeDatabase() {
  const client = await pool.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS streak_notifications (
        id SERIAL PRIMARY KEY,
        student_email VARCHAR(255) NOT NULL,
        student_name VARCHAR(255),
        username VARCHAR(255),
        previous_streak INTEGER NOT NULL,
        days_missed INTEGER NOT NULL,
        last_activity_date DATE NOT NULL,
        notification_sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_student_email 
      ON streak_notifications(student_email)
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_notification_date 
      ON streak_notifications(notification_sent_at)
    `);

    console.log("✅ Database tables initialized successfully");
  } catch (error) {
    console.error("❌ Database initialization error:", error);
    throw error;
  } finally {
    client.release();
  }
}

export default pool;