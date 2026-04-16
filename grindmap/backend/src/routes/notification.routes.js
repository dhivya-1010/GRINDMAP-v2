import express from "express";
import {
  handleStreakBrokenNotification,
  getStudentNotifications,
  getAllNotificationsController,
  getStudentStatsController,
} from "../controllers/notification.controller.js";

const router = express.Router();

// POST /api/notify/streak-broken - Send notification
router.post("/notify/streak-broken", handleStreakBrokenNotification);

// GET /api/notify/history/:email - Get notification history for a student
router.get("/notify/history/:email", getStudentNotifications);

// GET /api/notify/all - Get all notifications (admin)
router.get("/notify/all", getAllNotificationsController);

// GET /api/notify/stats/:email - Get student statistics
router.get("/notify/stats/:email", getStudentStatsController);

export default router;
