import mongoose from "mongoose";
import Metric from "../models/Metric.js";
import Server from "../models/Server.js";
import { generateAlerts } from "./alertController.js";
import logActivity from "../utils/logActivity.js";

// SAVE MONITORING METRICS AND GENERATE ALERTS
export const createMetric = async (req, res) => {
  try {
    const { serverId, cpu, memory, disk, uptime } = req.body;

    if (!serverId || !mongoose.isValidObjectId(serverId)) {
      return res.status(400).json({
        success: false,
        message: "Valid server ID is required"
      });
    }

    const values = [cpu, memory, disk, uptime];

    if (
      values.some(
        value =>
          value === undefined ||
          value === null ||
          !Number.isFinite(Number(value))
      ) ||
      [cpu, memory, disk].some(
        value => Number(value) < 0 || Number(value) > 100
      ) ||
      Number(uptime) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid metric values"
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
      cpu: Number(cpu),
      memory: Number(memory),
      disk: Number(disk),
      uptime: Number(uptime),
      source: "simulated"
    });

    server.metrics = {
      cpu: metric.cpu,
      memory: metric.memory,
      disk: metric.disk,
      uptime: metric.uptime
    };

    if (
      metric.cpu >= 90 ||
      metric.memory >= 90 ||
      metric.disk >= 90
    ) {
      server.status = "Warning";
    } else {
      server.status = "Online";
    }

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
    console.error("Create metric error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save monitoring metrics",
      error: error.message
    });
  }
};

// GET LATEST METRICS FOR ALL SERVERS
export const getLatestMetrics = async (req, res) => {
  try {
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
    console.error("Get latest metrics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve latest metrics"
    });
  }
};

// GET MONITORING HISTORY FOR A PARTICULAR SERVER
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
    console.error("Get metric history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve metric history"
    });
  }
};
