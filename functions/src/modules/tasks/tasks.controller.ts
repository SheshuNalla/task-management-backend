import type { Request, Response, NextFunction } from "express";

import { tasksService } from "./tasks.service.js";
import {
  createTaskSchema,
  assignTaskSchema,
  updateTaskStatusSchema,
} from "./tasks.schema.js";
import { AppError } from "../../utils/app-error.js";

const getTaskId = (id: string | string[] | undefined): string => {
  if (typeof id !== "string" || !id) {
    throw new AppError(400, "Invalid task ID");
  }

  return id;
};
export const tasksController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");

      const parsed = createTaskSchema.safeParse(req.body);

      if (!parsed.success) {
        throw new AppError(400, parsed.error.message);
      }

      const task = await tasksService.create(parsed.data, req.user);

      res.status(201).json({
        success: true,
        message: "Task created successfully",
        data: task,
      });
    } catch (error) {
      next(error);
    }
  },

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");

      const tasks = await tasksService.getAll(req.user);

      res.status(200).json({
        success: true,
        message: "Tasks retrieved successfully",
        data: tasks,
      });
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");

      const task = await tasksService.getById(
        getTaskId(req.params.id),
        req.user,
        );

      res.status(200).json({
        success: true,
        message: "Task retrieved successfully",
        data: task,
      });
    } catch (error) {
      next(error);
    }
  },

  async assign(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = assignTaskSchema.safeParse(req.body);

      if (!parsed.success) {
        throw new AppError(400, parsed.error.message);
      }

      const task = await tasksService.assign(
        getTaskId(req.params.id),
        parsed.data,
        );

      res.status(200).json({
        success: true,
        message: "Task assigned successfully",
        data: task,
      });
    } catch (error) {
      next(error);
    }
  },

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");

      const parsed = updateTaskStatusSchema.safeParse(req.body);

      if (!parsed.success) {
        throw new AppError(400, parsed.error.message);
      }

      const task = await tasksService.updateStatus(
        getTaskId(req.params.id),
        parsed.data,
        req.user,
      );

      res.status(200).json({
        success: true,
        message: "Task status updated successfully",
        data: task,
      });
    } catch (error) {
      next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const task = await tasksService.delete(getTaskId(req.params.id));

      res.status(200).json({
        success: true,
        message: "Task deleted successfully",
        data: task,
      });
    } catch (error) {
      next(error);
    }
  },
};