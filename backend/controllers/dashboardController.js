
import Server from "../models/Server.js";
import Alert from "../models/Alert.js";
import Metric from "../models/Metric.js";
import ActivityLog from "../models/ActivityLog.js";

// GET DASHBOARD STATISTICS
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalServers,
      onlineServers,
      warningServers,
      offlineServers,
      activeAlerts,
      totalActivities,
      latestMetrics
    ] = await Promise.all([
      Server.countDocuments(),
      Server.countDocuments({ status: "Online" }),
      Server.countDocuments({ status: "Warning" }),
      Server.countDocuments({ status: "Offline" }),
      Alert.countDocuments({
        status: { $in: ["Active", "Acknowledged"] }
      }),
      ActivityLog.countDocuments(),
      Metric.find()
        .populate("server", "name hostname")
        .sort({ createdAt: -1 })
        .limit(10)
    ]);

    const servers = await Server.find();

    const averageCPU = servers.length
      ? servers.reduce((sum, server) => sum + (server.metrics?.cpu || 0), 0) / servers.length
      : 0;

    const averageMemory = servers.length
      ? servers.reduce((sum, server) => sum + (server.metrics?.memory || 0), 0) / servers.length
      : 0;

    const averageDisk = servers.length
      ? servers.reduce((sum, server) => sum + (server.metrics?.disk || 0), 0) / servers.length
      : 0;

    return res.status(200).json({
      success: true,
      statistics: {
        totalServers,
        onlineServers,
        warningServers,
        offlineServers,
        activeAlerts,
        totalActivities,
        averageCPU: Number(averageCPU.toFixed(2)),
        averageMemory: Number(averageMemory.toFixed(2)),
        averageDisk: Number(averageDisk.toFixed(2))
      },
      latestMetrics
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics",
      error: error.message
    });
  }
};
