/**
 * Notification Database Service
 * Handles all database operations for streak notifications
 */

import pool from '../config/database.js';

/**
 * Save a streak notification to the database
 */
export async function saveNotification(notificationData) {
  const {
    studentEmail,
    studentName,
    username,
    previousStreak,
    daysMissed,
    lastActivityDate,
  } = notificationData;

  const query = `
    INSERT INTO streak_notifications 
    (student_email, student_name, username, previous_streak, days_missed, last_activity_date)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
  `;

  const values = [
    studentEmail,
    studentName,
    username,
    previousStreak,
    daysMissed,
    lastActivityDate,
  ];

  try {
    const result = await pool.query(query, values);
    return {
      success: true,
      data: result.rows[0],
    };
  } catch (error) {
    console.error('Database save error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Get all notifications for a specific student
 */
export async function getNotificationsByEmail(studentEmail, limit = 50) {
  const query = `
    SELECT * FROM streak_notifications
    WHERE student_email = $1
    ORDER BY notification_sent_at DESC
    LIMIT $2
  `;

  try {
    const result = await pool.query(query, [studentEmail, limit]);
    return {
      success: true,
      data: result.rows,
      count: result.rows.length,
    };
  } catch (error) {
    console.error('Database fetch error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Get all notifications (for admin/faculty)
 */
export async function getAllNotifications(limit = 100) {
  const query = `
    SELECT * FROM streak_notifications
    ORDER BY notification_sent_at DESC
    LIMIT $1
  `;

  try {
    const result = await pool.query(query, [limit]);
    return {
      success: true,
      data: result.rows,
      count: result.rows.length,
    };
  } catch (error) {
    console.error('Database fetch error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Get notification statistics for a student
 */
export async function getStudentStats(studentEmail) {
  const query = `
    SELECT 
      COUNT(*) as total_breaks,
      AVG(previous_streak) as avg_streak,
      MAX(previous_streak) as longest_streak,
      SUM(days_missed) as total_days_missed
    FROM streak_notifications
    WHERE student_email = $1
  `;

  try {
    const result = await pool.query(query, [studentEmail]);
    return {
      success: true,
      data: result.rows[0],
    };
  } catch (error) {
    console.error('Database stats error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Delete old notifications (cleanup)
 */
export async function deleteOldNotifications(daysOld = 90) {
  const query = `
    DELETE FROM streak_notifications
    WHERE notification_sent_at < NOW() - INTERVAL '${daysOld} days'
    RETURNING *
  `;

  try {
    const result = await pool.query(query);
    return {
      success: true,
      deleted: result.rowCount,
    };
  } catch (error) {
    console.error('Database delete error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}

