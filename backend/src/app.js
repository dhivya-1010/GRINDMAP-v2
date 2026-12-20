import express from "express";
import cors from "cors";
import scrapeRoutes from "./routes/scrape.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import universeRoutes from "./routes/universe.routes.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// 🔥 Clean route structure
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/universe", universeRoutes);
app.use("/api/scrape", scrapeRoutes);
app.use("/api/notify", notificationRoutes);

// Root route
app.get("/", (req, res) => {
  res.json({ service: "GrindMap API", status: "OK", health: "/health" });
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

export default app;