import pool from "../config/database.js";

export const PlatformModel = {
  async findByUserId(userId) {
    const result = await pool.query(
      `SELECT id, user_id, platform_name, username, stats, last_fetched_at, updated_at
       FROM platforms
       WHERE user_id = $1
       ORDER BY platform_name ASC`,
      [userId]
    );
    return result.rows;
  },

  async upsert(userId, platformName, username, stats = {}) {
    const result = await pool.query(
      `INSERT INTO platforms (user_id, platform_name, username, stats, last_fetched_at, updated_at)
       VALUES ($1, $2, $3, $4::jsonb, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       ON CONFLICT (user_id, platform_name)
       DO UPDATE SET
         username = EXCLUDED.username,
         stats = EXCLUDED.stats,
         last_fetched_at = CURRENT_TIMESTAMP,
         updated_at = CURRENT_TIMESTAMP
       RETURNING id, user_id, platform_name, username, stats, last_fetched_at, updated_at`,
      [userId, platformName.toLowerCase().trim(), username.trim(), JSON.stringify(stats)]
    );
    return result.rows[0];
  },
};
