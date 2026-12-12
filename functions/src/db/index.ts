
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

import { env } from "../config/env.js";

// Create PostgreSQL connection pool.
export const client = postgres(env.DATABASE_URL, {
  prepare: false,
  max: 1,
});

// Initialize Drizzle ORM.
export const db = drizzle(client);

