import { Router } from "express";
import { authenticateUser, authorize } from "../middlewares/auth.middleware.js";
import { getAuditLogs } from "../controllers/audit.controller.js";

const router = Router();

router.use(authenticateUser, authorize("admin"));

// there is deliberately no POST, PATCH or DELETE here. The log can only be read
router.get("/", getAuditLogs);

export default router;