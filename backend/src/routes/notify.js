import express from "express";
import pool from "../config/database.js";

const router = express.Router();

// Save notification
router.post("/save", async (req, res) => {
  try {
    const {
      student_email,
      student_name,
      previous_streak,
      days_missed,
      last_activity_date
    } = req.body;

    const result = await pool.query(
      `INSERT INTO streak_notifications 
      (student_email, student_name, previous_streak, days_missed, last_activity_date)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
      [
        student_email,
        student_name,
        previous_streak,
        days_missed,
        last_activity_date
      ]
    );

    console.log("✅ Notification saved with ID:", result.rows[0].id);

    res.json({
      success: true,
      data: result.rows[0]
    });

  } catch (err) {
    console.error("❌ Insert error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;