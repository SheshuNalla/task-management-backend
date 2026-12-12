
import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";
import { authorize } from "../../middleware/authorize.middleware.js";
import { usersController } from "./users.controller.js";

const router = Router();

router.get("/me", authenticate, usersController.getMe);

router.get(
  "/members",
  authenticate,
  authorize("admin"),
  usersController.getMembers,
);

export default router;
