import express from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import {
  getUniverseOverview,
  postSimulateFuture,
  postAssistantMessage,
  updateMissionStatus,
} from "../controllers/universe.controller.js";

const router = express.Router();

router.use(authenticateToken);

router.get("/overview", getUniverseOverview);
router.post("/simulate", postSimulateFuture);
router.post("/assistant", postAssistantMessage);
router.put("/missions/:missionKey", updateMissionStatus);

export default router;
