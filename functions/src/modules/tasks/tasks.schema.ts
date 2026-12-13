import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().trim().min(2).max(150),
  description: z.string().trim().max(2000).optional(),
  assignedTo: z.string().uuid(),
});

export const assignTaskSchema = z.object({
  assignedTo: z.string().uuid(),
});

export const updateTaskStatusSchema = z.object({
  status: z.enum(["backlog", "in_progress", "completed"]),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type AssignTaskInput = z.infer<typeof assignTaskSchema>;
export type UpdateTaskStatusInput = z.infer<
  typeof updateTaskStatusSchema
>;