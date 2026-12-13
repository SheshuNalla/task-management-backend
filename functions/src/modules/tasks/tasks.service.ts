
import { and, eq, desc } from "drizzle-orm";

import { db } from "../../db/index.js";
import { profiles, tasks } from "../../db/schema.js";
import { AppError } from "../../utils/app-error.js";

import type { Profile } from "../../db/schema.js";
import type {
  CreateTaskInput,
  AssignTaskInput,
  UpdateTaskStatusInput,
} from "./tasks.schema.js";

export const tasksService = {
  async create(input: CreateTaskInput, user: Profile) {
    const [member] = await db
      .select()
      .from(profiles)
      .where(
        and(
          eq(profiles.id, input.assignedTo),
          eq(profiles.role, "member"),
        ),
      )
      .limit(1);

    if (!member) {
      throw new AppError(400, "Assigned user must be a valid member");
    }

    const [task] = await db
      .insert(tasks)
      .values({
        title: input.title,
        description: input.description,
        assignedTo: input.assignedTo,
        createdBy: user.id,
      })
      .returning();

    return task;
  },

  async getAll(user: Profile) {
    const query = db.select().from(tasks);

    if (user.role === "member") {
      return query
        .where(eq(tasks.assignedTo, user.id))
        .orderBy(desc(tasks.createdAt));
    }

    return query.orderBy(desc(tasks.createdAt));
  },

  async getById(id: string, user: Profile) {
    const [task] = await db
      .select()
      .from(tasks)
      .where(eq(tasks.id, id))
      .limit(1);

    if (!task) {
      throw new AppError(404, "Task not found");
    }

    if (user.role === "member" && task.assignedTo !== user.id) {
      throw new AppError(403, "You cannot access this task");
    }

    return task;
  },

  async assign(id: string, input: AssignTaskInput) {
    const [existingTask] = await db
      .select()
      .from(tasks)
      .where(eq(tasks.id, id))
      .limit(1);

    if (!existingTask) {
      throw new AppError(404, "Task not found");
    }

    if (existingTask.status === "completed") {
      throw new AppError(400, "Completed tasks cannot be reassigned");
    }

    const [member] = await db
      .select()
      .from(profiles)
      .where(
        and(
          eq(profiles.id, input.assignedTo),
          eq(profiles.role, "member"),
        ),
      )
      .limit(1);

    if (!member) {
      throw new AppError(400, "Assigned user must be a valid member");
    }

    const [task] = await db
      .update(tasks)
      .set({
        assignedTo: input.assignedTo,
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, id))
      .returning();

    return task;
  },

  async updateStatus(
    id: string,
    input: UpdateTaskStatusInput,
    user: Profile,
  ) {
    const task = await this.getById(id, user);

    const allowedTransitions: Record<string, string | null> = {
      backlog: "in_progress",
      in_progress: "completed",
      completed: null,
    };

    if (allowedTransitions[task.status] !== input.status) {
      throw new AppError(
        400,
        `Invalid status transition from ${task.status} to ${input.status}`,
      );
    }

    const [updatedTask] = await db
      .update(tasks)
      .set({
        status: input.status,
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, id))
      .returning();

    return updatedTask;
  },

  async delete(id: string) {
    const [deletedTask] = await db
      .delete(tasks)
      .where(eq(tasks.id, id))
      .returning();

    if (!deletedTask) {
      throw new AppError(404, "Task not found");
    }

    return deletedTask;
  },
};
