
import ActivityLog from "../models/ActivityLog.js";

// GET ALL ACTIVITY LOGS
export const getActivityLogs = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(req.query.limit) || 20)
    );

    const skip = (page - 1) * limit;

    const [activities, total] = await Promise.all([
      ActivityLog.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      ActivityLog.countDocuments()
    ]);

    return res.status(200).json({
      success: true,
      count: activities.length,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      activities
    });
  } catch (error) {
    console.error("Get activity logs error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve activity logs",
      error: error.message
    });
  }
};
