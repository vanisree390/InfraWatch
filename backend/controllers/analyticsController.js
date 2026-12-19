
import Metric from "../models/Metric.js";
import Server from "../models/Server.js";
import Alert from "../models/Alert.js";

// GET ANALYTICS SUMMARY
export const getAnalytics = async (req, res) => {
  try {
    const [
      totalServers,
      totalMetrics,
      totalAlerts,
      resolvedAlerts,
      activeAlerts,
      metrics
    ] = await Promise.all([
      Server.countDocuments(),

      Metric.countDocuments(),

      Alert.countDocuments(),

      Alert.countDocuments({
        status: "Resolved"
      }),

      Alert.countDocuments({
        status: { $in: ["Active", "Acknowledged"] }
      }),

      Metric.find()
        .populate({
          path: "server",
          select: "name hostname",
          options: { strictPopulate: false }
        })
        .sort({ createdAt: -1 })
        .limit(100)
        .lean()
    ]);

    // Calculate average resource utilization
    const average = (field) => {
      if (!metrics.length) return 0;

      const total = metrics.reduce(
        (sum, item) => sum + Number(item[field] || 0),
        0
      );

      return Number((total / metrics.length).toFixed(2));
    };

    // Prepare analytics summary
    const analytics = {
      totalServers,
      totalMetrics,
      totalAlerts,
      resolvedAlerts,
      activeAlerts,
      averageCPU: average("cpu"),
      averageMemory: average("memory"),
      averageDisk: average("disk")
    };

    // Prepare recent monitoring readings
    const recentMetrics = metrics.map((metric) => ({
      _id: metric._id,
      server: metric.server
        ? {
            _id: metric.server._id,
            name: metric.server.name,
            hostname: metric.server.hostname
          }
        : null,
      cpu: metric.cpu,
      memory: metric.memory,
      disk: metric.disk,
      uptime: metric.uptime,
      createdAt: metric.createdAt
    }));

    const rawMetrics = await Metric.collection.find({
  _id: {
    $in: [
      new (await import("mongoose")).default.Types.ObjectId("6b2622f125dfad8c69056392"),
      new (await import("mongoose")).default.Types.ObjectId("6b2622f225dfad8c69056393")
    ]
  }
}).toArray();

console.log("RAW METRICS FROM DATABASE:", rawMetrics);

    return res.status(200).json({
      success: true,
      analytics,
      recentMetrics
    });

  } catch (error) {
    console.error("Analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve analytics",
      error: error.message
    });
  }
};
