import express from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import {
  getUserData,
  upsertPlatform,
  upsertActivity,
  upsertStreak,
} from "../controllers/user.controller.js";

const router = express.Router();

router.use(authenticateToken);

router.get("/data", getUserData);
router.put("/platforms", upsertPlatform);
router.put("/activities", upsertActivity);
router.put("/streak", upsertStreak);

export default router;
