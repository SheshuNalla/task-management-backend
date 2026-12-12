import type { Request, Response, NextFunction } from "express";
import { eq } from "drizzle-orm";

import { supabase } from "../config/supabase.js";
import { db } from "../db/index.js";
import { profiles } from "../db/schema.js";

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Authentication token is required",
      });
      return;
    }

    const token = authHeader.slice(7);

    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      res.status(401).json({
        success: false,
        message: "Invalid or expired access token",
      });
      return;
    }

    const [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, data.user.id))
      .limit(1);

    if (!profile) {
      res.status(401).json({
        success: false,
        message: "User profile not found",
      });
      return;
    }

    req.user = profile;

    next();
  } catch (error) {
    next(error);
  }
};
