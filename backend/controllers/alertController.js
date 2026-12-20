
import mongoose from "mongoose";
import Alert from "../models/Alert.js";
import logActivity from "../utils/logActivity.js";

// GET ALL ALERTS
export const getAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find()
      .populate("server", "name hostname")
      .populate("acknowledgedBy", "name email")
      .populate("resolvedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: alerts.length,
      alerts
    });
  } catch (error) {
    console.error("Get alerts error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve alerts"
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

    const alert = await Alert.findById(id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found"
      });
    }

    const previousStatus = alert.status;

    if (previousStatus === status) {
      return res.status(400).json({
        success: false,
        message: `Alert is already ${status}`
      });
    }

    alert.status = status;

    if (status === "Acknowledged") {
      alert.acknowledgedBy = req.user.id;
      alert.acknowledgedAt = new Date();

      alert.resolvedBy = null;
      alert.resolvedAt = null;
    }

    if (status === "Resolved") {
      alert.resolvedBy = req.user.id;
      alert.resolvedAt = new Date();
    }

    if (status === "Active") {
      alert.acknowledgedBy = null;
      alert.acknowledgedAt = null;
      alert.resolvedBy = null;
      alert.resolvedAt = null;
    }

    await alert.save();

    await logActivity({
      userId: req.user.id,
      action: "ALERT_STATUS_UPDATED",
      description: `Alert ${alert.metricType} changed from ${previousStatus} to ${status}`,
      resourceType: "Alert",
      resourceId: alert._id
    });

    const updatedAlert = await Alert.findById(alert._id)
      .populate("server", "name hostname")
      .populate("acknowledgedBy", "name email")
      .populate("resolvedBy", "name email");

    return res.status(200).json({
      success: true,
      message: "Alert status updated successfully",
      alert: updatedAlert
    });

  } catch (error) {
    console.error("Update alert status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update alert"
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
    console.error("Generate alerts error:", error.message);
    throw error;
  }
};
