import express from "express";
import { getActivityLogs } from "../controllers/activityLogController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get activity logs (authenticated users only)
router.get("/", protect, getActivityLogs);

export default router;