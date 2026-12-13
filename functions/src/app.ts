import express from "express";
import { env } from "./config/env.js";
import authRoutes from "./modules/auth/auth.routes.js";
import usersRoutes from "./modules/users/users.routes.js";
import { errorHandler } from "./middleware/error.middleware.js";
import tasksRoutes from "./modules/tasks/tasks.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import swaggerUi from "swagger-ui-express";
import { openApiSpec } from "./config/swagger.js";
import cors from "cors";

const app = express();
app.use("/api/auth", authRoutes);

// Global middleware
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);
// Swagger documentation
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));

// Raw OpenAPI JSON
app.get("/docs.json", (_req, res) => {
  res.status(200).json(openApiSpec);
});
app.set("env", env.NODE_ENV);
app.use("/auth", authRoutes)
app.use("/users", usersRoutes);
app.use("/tasks", tasksRoutes);
app.use("/dashboard", dashboardRoutes);

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Task Management API is running",
  });
});
app.use(errorHandler);

export default app;
