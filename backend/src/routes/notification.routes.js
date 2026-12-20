import express from "express";
import {
  handleStreakBrokenNotification,
  getStudentNotifications,
  getAllNotificationsController,
  getStudentStatsController,
} from "../controllers/notification.controller.js";

const router = express.Router();

// POST /api/notify/streak-broken - Send notification
router.post("/streak-broken", handleStreakBrokenNotification);

// GET /api/notify/history/:email - Get notification history for a student
router.get("/history/:email", getStudentNotifications);

// GET /api/notify/all - Get all notifications (admin)
router.get("/all", getAllNotificationsController);

// GET /api/notify/stats/:email - Get student statistics
router.get("/stats/:email", getStudentStatsController);

export default router;
