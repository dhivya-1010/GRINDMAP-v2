import pool from "../config/database.js";

export const ActivityModel = {
  async findByUserId(userId, limit = 365) {
    const result = await pool.query(
      `SELECT id, user_id, activity_date, problems_solved, daily_goal, platform_breakdown, updated_at
       FROM activities
       WHERE user_id = $1
       ORDER BY activity_date DESC
       LIMIT $2`,
      [userId, limit]
    );
    return result.rows;
  },

  async upsert(userId, activityDate, problemsSolved, dailyGoal = 1, platformBreakdown = {}) {
    const result = await pool.query(
      `INSERT INTO activities (user_id, activity_date, problems_solved, daily_goal, platform_breakdown, updated_at)
       VALUES ($1, $2, $3, $4, $5::jsonb, CURRENT_TIMESTAMP)
       ON CONFLICT (user_id, activity_date)
       DO UPDATE SET
         problems_solved = EXCLUDED.problems_solved,
         daily_goal = EXCLUDED.daily_goal,
         platform_breakdown = EXCLUDED.platform_breakdown,
         updated_at = CURRENT_TIMESTAMP
       RETURNING id, user_id, activity_date, problems_solved, daily_goal, platform_breakdown, updated_at`,
      [userId, activityDate, problemsSolved, dailyGoal, JSON.stringify(platformBreakdown)]
    );
    return result.rows[0];
  },
};
