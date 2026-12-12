import { eq } from "drizzle-orm";

import { db } from "../../db/index.js";
import { profiles } from "../../db/schema.js";

export const usersService = {
  async getMembers() {
    return db
      .select({
        id: profiles.id,
        name: profiles.name,
        email: profiles.email,
        role: profiles.role,
        createdAt: profiles.createdAt,
      })
      .from(profiles)
      .where(eq(profiles.role, "member"));
  },
};
