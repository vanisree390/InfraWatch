
import mongoose from "mongoose";
import Alert from "../models/Alert.js";
import logActivity from "../utils/logActivity.js";

// GET ALL ALERTS
export const getAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find()
      .populate("server", "name hostname")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: alerts.length,
      alerts
    });
  } catch (error) {
    console.error("Get alerts error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve alerts",
      error: error.message
    });
  }
};

// UPDATE ALERT STATUS
export const updateAlertStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid alert ID"
      });
    }

    if (!["Active", "Acknowledged", "Resolved"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid alert status"
      });
    }

    const alert = await Alert.findById(id)
      .populate("server", "name hostname");

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found"
      });
    }

    const previousStatus = alert.status;

    alert.status = status;
    await alert.save();

    await logActivity({
      userId: req.user?.id,
      action: "ALERT_STATUS_UPDATED",
      description: `Alert for ${alert.metricType} on server ${alert.server?.name || "Unknown"} changed from ${previousStatus} to ${status}`,
      resourceType: "Alert",
      resourceId: alert._id
    });

    return res.status(200).json({
      success: true,
      message: "Alert status updated successfully",
      alert
    });
  } catch (error) {
    console.error("Update alert status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update alert",
      error: error.message
    });
  }
};

// GENERATE ALERTS WHEN USAGE REACHES THRESHOLD
export const generateAlerts = async (server, metric) => {
  try {
    const checks = [
      { type: "CPU", value: metric.cpu },
      { type: "Memory", value: metric.memory },
      { type: "Disk", value: metric.disk }
    ];

    for (const check of checks) {
      if (check.value >= 90) {
        const existingAlert = await Alert.findOne({
          server: server._id,
          metricType: check.type,
          status: { $in: ["Active", "Acknowledged"] }
        });

        if (!existingAlert) {
          const severity =
            check.value >= 95 ? "Critical" : "Warning";

          await Alert.create({
            server: server._id,
            metricType: check.type,
            value: check.value,
            threshold: 90,
            severity,
            message: `${check.type} usage reached ${check.value}%`
          });

          console.log(
            `${severity} alert generated: ${server.name} - ${check.type}`
          );
        }
      }
    }
  } catch (error) {
    console.error("Generate alerts error:", error);
    throw error;
  }
};
