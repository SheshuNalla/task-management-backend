import express from "express";
import { env } from "./config/env.js";
import authRoutes from "./modules/auth/auth.routes.js";
import usersRoutes from "./modules/users/users.routes.js";
const app = express();
app.use("/api/auth", authRoutes);

// Global middleware
app.use(express.json());
app.set("env", env.NODE_ENV);
app.use("/api/users", usersRoutes);

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Task Management API is running",
  });
});

export default app;
