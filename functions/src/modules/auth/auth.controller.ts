
import type { Request, Response, NextFunction } from "express";

import { authService } from "./auth.service.js";
import { loginSchema, registerSchema, logoutSchema } from "./auth.schema.js";
import { AppError } from "../../utils/app-error.js";

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = registerSchema.safeParse(req.body);

      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: parsed.error.flatten(),
        });
        return;
      }

      const result = await authService.register(parsed.data);

      res.status(201).json({
        success: true,
        message: "Registration successful",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = loginSchema.safeParse(req.body);

      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: parsed.error.flatten(),
        });
        return;
      }

      const result = await authService.login(parsed.data);

      res.status(200).json({
        success: true,
        message: "Login successful",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
  async logout(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = logoutSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(400, parsed.error.message);
    }

    const authHeader = req.headers.authorization;
    const accessToken = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : undefined;

    if (!accessToken) {
      throw new AppError(401, "Authentication token is required");
    }

    await authService.logout(parsed.data.refreshToken, accessToken);

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
},
};
