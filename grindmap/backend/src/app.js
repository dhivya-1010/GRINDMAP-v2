import express from "express";
import cors from "cors";
import scrapeRoutes from "./routes/scrape.routes.js";
import notificationRoutes from "./routes/notification.routes.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// 🔥 Clean route structure
app.use("/api/scrape", scrapeRoutes);
app.use("/api/notify", notificationRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

export default app;