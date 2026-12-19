
import ActivityLog from "../models/ActivityLog.js";

const logActivity = async ({
  userId,
  action,
  description,
  resourceType,
  resourceId = null
}) => {
  try {
    if (!userId) return;

    await ActivityLog.create({
      user: userId,
      action,
      description,
      resourceType,
      resourceId
    });
  } catch (error) {
    console.error("Activity logging failed:", error.message);
  }
};

export default logActivity;
