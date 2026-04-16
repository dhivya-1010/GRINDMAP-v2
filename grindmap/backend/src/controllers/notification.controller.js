/**
 * Notification Controller
 * Handles streak broken notifications to faculty
 */

import {
  saveNotification,
  getNotificationsByEmail,
  getAllNotifications,
  getStudentStats,
} from "../services/notificationDb.service.js";

export async function handleStreakBrokenNotification(req, res) {
  try {
    const {
      studentEmail,
      studentName,
      username,
      lastActivityDate,
      daysMissed,
      previousStreak,
      timestamp,
    } = req.body;

    // Validate required fields
    if (!studentEmail || !lastActivityDate || !daysMissed) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields",
      });
    }

    // Create notification message
    const message = `
🚨 STREAK BROKEN ALERT 🚨

Student Email: ${studentEmail}
Student Name: ${studentName}
Username: ${username}
Previous Streak: ${previousStreak} days 🔥
Last Activity: ${lastActivityDate}
Days Missed: ${daysMissed}
Alert Time: ${new Date(timestamp).toLocaleString()}

Your coding streak has been broken! Get back to coding to start a new streak.
    `.trim();

    console.log("\n" + "=".repeat(60));
    console.log(message);
    console.log("=".repeat(60) + "\n");

    // Save notification to database
    const dbResult = await saveNotification({
      studentEmail,
      studentName,
      username,
      previousStreak,
      daysMissed,
      lastActivityDate,
    });

    if (!dbResult.success) {
      console.error("⚠️ Failed to save to database:", dbResult.error);
      // Continue anyway - don't fail the whole request
    } else {
      console.log(
        "✅ Notification saved to database with ID:",
        dbResult.data.id,
      );
    }

    // TODO: Send Email (using nodemailer)
    // await sendEmail({
    //   to: studentEmail,
    //   subject: 'Your Coding Streak Has Broken 🔥',
    //   text: message,
    // });

    res.json({
      success: true,
      message: "Notification logged and saved successfully",
      data: {
        studentEmail,
        studentName,
        daysMissed,
        notificationSent: true,
        savedToDb: dbResult.success,
        dbId: dbResult.data?.id,
      },
    });
  } catch (error) {
    console.error("Notification error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get notification history for a student
 */
export async function getStudentNotifications(req, res) {
  try {
    const { email } = req.params;
    const limit = parseInt(req.query.limit) || 50;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Email parameter is required",
      });
    }

    const result = await getNotificationsByEmail(email, limit);

    if (!result.success) {
      return res.status(500).json(result);
    }

    res.json({
      success: true,
      data: result.data,
      count: result.count,
    });
  } catch (error) {
    console.error("Get notifications error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get all notifications (admin)
 */
export async function getAllNotificationsController(req, res) {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const result = await getAllNotifications(limit);

    if (!result.success) {
      return res.status(500).json(result);
    }

    res.json({
      success: true,
      data: result.data,
      count: result.count,
    });
  } catch (error) {
    console.error("Get all notifications error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get student statistics
 */
export async function getStudentStatsController(req, res) {
  try {
    const { email } = req.params;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Email parameter is required",
      });
    }

    const result = await getStudentStats(email);

    if (!result.success) {
      return res.status(500).json(result);
    }

    res.json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Get stats error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}
