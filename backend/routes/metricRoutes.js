
import express from "express";

import {
  createMetric,
  getLatestMetrics,
  getServerMetricHistory
} from "../controllers/metricController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", createMetric);
router.get("/latest", getLatestMetrics);
router.get("/history/:serverId", getServerMetricHistory);

export default router;
