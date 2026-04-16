import express from "express";
import { scrapePlatform } from "../controllers/scrape.controller.js";

const router = express.Router();

// POST /api/scrape - Scrape data for a specific platform and username
router.post("/scrape", scrapePlatform);

export default router;
