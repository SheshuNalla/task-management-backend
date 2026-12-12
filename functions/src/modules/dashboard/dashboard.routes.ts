import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";
import { dashboardController } from "./dashboard.controller.js";

const router = Router();

router.get("/", authenticate, dashboardController.getStats);

export default router;