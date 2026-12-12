import type { Request, Response, NextFunction } from "express";
import { usersService } from "./users.service.js";

export const usersController = {
  getMe(req: Request, res: Response) {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Unauthenticated",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "User profile retrieved successfully",
      data: req.user,
    });
  },
  async getMembers(_req: Request, res: Response, next: NextFunction) {
    try {
      const members = await usersService.getMembers();

      res.status(200).json({
        success: true,
        message: "Members retrieved successfully",
        data: members,
      });
    } catch (error) {
      next(error);
    }
  },
};
