const pool = require("../config/db");

const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS streak_notifications (
        id SERIAL PRIMARY KEY,
        student_email TEXT,
        student_name TEXT,
        previous_streak INT,
        days_missed INT,
        last_activity DATE,
        notification_sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log("Table initialized successfully");
  } catch (err) {
    console.error("Table creation error:", err);
  }
};

module.exports = initDB;