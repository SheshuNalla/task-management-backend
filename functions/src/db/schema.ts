
import {
  pgEnum,
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// Reference Supabase's existing Auth users table.


// Application roles.
export const userRoleEnum = pgEnum("user_role", [
  "admin",
  "member",
]);

// Task workflow statuses.
export const taskStatusEnum = pgEnum("task_status", [
  "backlog",
  "in_progress",
  "completed",
]);

// User profiles.
export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id").primaryKey(),

    name: varchar("name", { length: 100 }).notNull(),

    email: varchar("email", { length: 255 })
      .notNull(),

    role: userRoleEnum("role")
      .notNull()
      .default("member"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("profiles_email_unique").on(table.email),
  ],
);

// Tasks.
export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    title: varchar("title", { length: 200 }).notNull(),

    description: text("description"),

    status: taskStatusEnum("status")
      .notNull()
      .default("backlog"),

    assignedTo: uuid("assigned_to")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),

    createdBy: uuid("created_by")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("tasks_assigned_to_idx").on(table.assignedTo),
    index("tasks_created_by_idx").on(table.createdBy),
    index("tasks_status_idx").on(table.status),
  ],
);

export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;

export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;