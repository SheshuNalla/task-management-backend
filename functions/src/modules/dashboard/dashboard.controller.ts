import type { Request, Response, NextFunction } from "express";

import { dashboardService } from "./dashboard.service.js";
import { AppError } from "../../utils/app-error.js";

export const dashboardController = {
  async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError(401, "Authentication required");
      }

      const stats = await dashboardService.getStats(req.user);

      res.status(200).json({
        success: true,
        message: "Dashboard statistics retrieved successfully",
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  },
};