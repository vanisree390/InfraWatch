
import express from "express";

import {
  createServer,
  getServers,
  getServerById,
  updateServer,
  deleteServer
} from "../controllers/serverController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All server APIs require login
router.use(protect);

router.route("/")
  .get(getServers)
  .post(createServer);

router.route("/:id")
  .get(getServerById)
  .put(updateServer)
  .delete(deleteServer);

export default router;
