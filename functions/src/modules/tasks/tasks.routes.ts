import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";
import { authorize } from "../../middleware/authorize.middleware.js";
import { tasksController } from "./tasks.controller.js";

const router = Router();

router.use(authenticate);

router.post("/", authorize("admin"), tasksController.create);

router.get("/", tasksController.getAll);

router.get("/:id", tasksController.getById);

router.patch(
  "/:id/assign",
  authorize("admin"),
  tasksController.assign,
);

router.patch("/:id/status", tasksController.updateStatus);

router.delete("/:id", authorize("admin"), tasksController.delete);

export default router;