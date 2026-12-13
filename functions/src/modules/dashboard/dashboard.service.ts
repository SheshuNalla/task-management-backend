import { eq } from "drizzle-orm";

import { db } from "../../db/index.js";
import { tasks } from "../../db/schema.js";
import type { Profile } from "../../db/schema.js";

export const dashboardService = {
  async getStats(user: Profile) {
    const taskRecords =
      user.role === "admin"
        ? await db.select({ status: tasks.status }).from(tasks)
        : await db
            .select({ status: tasks.status })
            .from(tasks)
            .where(eq(tasks.assignedTo, user.id));

    const totalTasks = taskRecords.length;
    const backlog = taskRecords.filter(
      (task) => task.status === "backlog",
    ).length;
    const pending = taskRecords.filter(
      (task) => task.status === "in_progress",
    ).length;
    const completed = taskRecords.filter(
      (task) => task.status === "completed",
    ).length;

    return {
      totalTasks,
      backlog,
      pending,
      completed,
    };
  },
};