import pool from "../config/database.js";

export const StreakModel = {
  async findByUserId(userId) {
    const result = await pool.query(
      `SELECT id, user_id, current_streak, longest_streak, last_activity_date, updated_at
       FROM streaks
       WHERE user_id = $1`,
      [userId]
    );
    return result.rows[0] || null;
  },

  async upsert(userId, currentStreak, longestStreak, lastActivityDate) {
    const result = await pool.query(
      `INSERT INTO streaks (user_id, current_streak, longest_streak, last_activity_date, updated_at)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
       ON CONFLICT (user_id)
       DO UPDATE SET
         current_streak = EXCLUDED.current_streak,
         longest_streak = GREATEST(streaks.longest_streak, EXCLUDED.longest_streak),
         last_activity_date = EXCLUDED.last_activity_date,
         updated_at = CURRENT_TIMESTAMP
       RETURNING id, user_id, current_streak, longest_streak, last_activity_date, updated_at`,
      [userId, currentStreak, longestStreak, lastActivityDate]
    );
    return result.rows[0];
  },
};
