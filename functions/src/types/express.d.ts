
import type { Profile } from "../db/schema.js";

declare global {
  namespace Express {
    interface Request {
      user?: Profile;
    }
  }
}

export {};
