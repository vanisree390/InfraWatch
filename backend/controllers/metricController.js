
import mongoose from "mongoose";
import Metric from "../models/Metric.js";
import Server from "../models/Server.js";
import { generateAlerts } from "./alertController.js";
import logActivity from "../utils/logActivity.js";

const OFFLINE_AFTER_MS = 5 * 60 * 1000;

// SAVE MONITORING METRICS
export const createMetric = async (req, res) => {
  try {
    const { serverId, cpu, memory, disk, uptime } = req.body;

    if (!serverId || !mongoose.isValidObjectId(serverId)) {
      return res.status(400).json({
        success: false,
        message: "Valid server ID is required"
      });
    }

    const values = { cpu, memory, disk, uptime };

    // Reject missing, empty and non-numeric values.
    for (const [field, value] of Object.entries(values)) {
      if (
        value === undefined ||
        value === null ||
        (typeof value !== "number" && typeof value !== "string") ||
        (typeof value === "string" && value.trim() === "") ||
        !Number.isFinite(Number(value))
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a valid number`
        });
      }
    }

    const numericValues = {
      cpu: Number(cpu),
      memory: Number(memory),
      disk: Number(disk),
      uptime: Number(uptime)
    };

    // Resource values must be between 0 and 100.
    for (const field of ["cpu", "memory", "disk"]) {
      if (
        numericValues[field] < 0 ||
        numericValues[field] > 100
      ) {
        return res.status(400).json({
          success: false,
          message: `${field.toUpperCase()} must be between 0 and 100`
        });
      }
    }

    if (numericValues.uptime < 0) {
      return res.status(400).json({
        success: false,
        message: "Uptime cannot be negative"
      });
    }

    const server = await Server.findById(serverId);

    if (!server) {
      return res.status(404).json({
        success: false,
        message: "Server not found"
      });
    }

    const metric = await Metric.create({
      server: serverId,
      ...numericValues,
      source: "simulated"
    });

    server.metrics = {
      ...numericValues
    };

    server.status =
      numericValues.cpu >= 90 ||
      numericValues.memory >= 90 ||
      numericValues.disk >= 90
        ? "Warning"
        : "Online";

    await server.save();

    await generateAlerts(server, metric);

    await logActivity({
      userId: req.user?.id,
      action: "METRIC_SUBMITTED",
      description: `Monitoring metrics submitted for server ${server.name}. CPU: ${metric.cpu}%, Memory: ${metric.memory}%, Disk: ${metric.disk}%`,
      resourceType: "Metric",
      resourceId: metric._id
    });

    return res.status(201).json({
      success: true,
      message: "Monitoring metrics saved successfully",
      metric
    });

  } catch (error) {
    console.error("Create metric error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to save monitoring metrics"
    });
  }
};

// GET LATEST METRICS AND REFRESH SERVER STATUS
export const getLatestMetrics = async (req, res) => {
  try {
    const now = new Date();
    const offlineBefore = new Date(
      now.getTime() - OFFLINE_AFTER_MS
    );

    const latestMetrics = await Metric.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$server",
          latestMetric: { $first: "$$ROOT" }
        }
      }
    ]);

    const latestMetricMap = new Map();

    for (const item of latestMetrics) {
      latestMetricMap.set(
        item._id.toString(),
        item.latestMetric
      );
    }

    const servers = await Server.find().select("_id");

    const operations = [];

    for (const server of servers) {
      const latestMetric = latestMetricMap.get(
        server._id.toString()
      );

      let status = "Offline";

      if (
        latestMetric &&
        new Date(latestMetric.createdAt) >= offlineBefore
      ) {
        status =
          latestMetric.cpu >= 90 ||
          latestMetric.memory >= 90 ||
          latestMetric.disk >= 90
            ? "Warning"
            : "Online";
      }

      operations.push({
        updateOne: {
          filter: { _id: server._id },
          update: { $set: { status } }
        }
      });
    }

    if (operations.length > 0) {
      await Server.bulkWrite(operations);
    }

    const metrics = await Metric.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$server",
          latestMetric: { $first: "$$ROOT" }
        }
      },
      { $replaceRoot: { newRoot: "$latestMetric" } },
      {
        $lookup: {
          from: "servers",
          localField: "server",
          foreignField: "_id",
          as: "server"
        }
      },
      { $unwind: "$server" },
      { $sort: { createdAt: -1 } }
    ]);

    return res.status(200).json({
      success: true,
      metrics
    });

  } catch (error) {
    console.error("Get latest metrics error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve latest metrics"
    });
  }
};

// GET MONITORING HISTORY
export const getServerMetricHistory = async (req, res) => {
  try {
    const { serverId } = req.params;

    if (!mongoose.isValidObjectId(serverId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid server ID"
      });
    }

    const server = await Server.findById(serverId);

    if (!server) {
      return res.status(404).json({
        success: false,
        message: "Server not found"
      });
    }

    const metrics = await Metric.find({ server: serverId })
      .sort({ createdAt: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      metrics
    });

  } catch (error) {
    console.error("Get metric history error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve metric history"
    });
  }
};
