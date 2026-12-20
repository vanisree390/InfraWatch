
import mongoose from "mongoose";
import Server from "../models/Server.js";
import Metric from "../models/Metric.js";
import Alert from "../models/Alert.js";
import logActivity from "../utils/logActivity.js";

// ADD SERVER
export const createServer = async (req, res) => {
  try {
    const {
      name,
      hostname,
      ipAddress,
      environment,
      region,
      operatingSystem
    } = req.body;

    if (
      !name ||
      !hostname ||
      !ipAddress ||
      !environment ||
      !region ||
      !operatingSystem
    ) {
      return res.status(400).json({
        success: false,
        message: "All server fields are required"
      });
    }

    const existingServer = await Server.findOne({
      hostname: hostname.trim().toLowerCase()
    });

    if (existingServer) {
      return res.status(409).json({
        success: false,
        message: "A server with this hostname already exists"
      });
    }

    const server = await Server.create({
      name,
      hostname,
      ipAddress,
      environment,
      region,
      operatingSystem,
      createdBy: req.user.id
    });

    await logActivity({
      userId: req.user?.id,
      action: "SERVER_CREATED",
      description: `New server ${server.name} was created`,
      resourceType: "Server",
      resourceId: server._id
    });

    return res.status(201).json({
      success: true,
      message: "Server added successfully",
      server
    });

  } catch (error) {
    console.error("Create server:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to add server"
    });
  }
};

// GET ALL SERVERS
export const getServers = async (req, res) => {
  try {
    const servers = await Server.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: servers.length,
      servers
    });

  } catch (error) {
    console.error("Get servers:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch servers"
    });
  }
};

// GET SINGLE SERVER
export const getServerById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid server ID"
      });
    }

    const server = await Server.findById(req.params.id)
      .populate("createdBy", "name email");

    if (!server) {
      return res.status(404).json({
        success: false,
        message: "Server not found"
      });
    }

    return res.status(200).json({
      success: true,
      server
    });

  } catch (error) {
    console.error("Get server:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch server"
    });
  }
};

// UPDATE SERVER
export const updateServer = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid server ID"
      });
    }

    const allowedFields = [
      "name",
      "hostname",
      "ipAddress",
      "environment",
      "region",
      "operatingSystem"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid update fields provided"
      });
    }

    const server = await Server.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!server) {
      return res.status(404).json({
        success: false,
        message: "Server not found"
      });
    }

    await logActivity({
      userId: req.user?.id,
      action: "SERVER_UPDATED",
      description: `Server ${server.name} was updated`,
      resourceType: "Server",
      resourceId: server._id
    });

    return res.status(200).json({
      success: true,
      message: "Server updated successfully",
      server
    });

  } catch (error) {
    console.error("Update server:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Hostname already exists"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update server"
    });
  }
};

// DELETE SERVER AND ASSOCIATED RECORDS
export const deleteServer = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid server ID"
      });
    }

    let server;

    await session.withTransaction(async () => {
      server = await Server.findById(req.params.id).session(session);

      if (!server) {
        const error = new Error("Server not found");
        error.statusCode = 404;
        throw error;
      }

      // Delete associated monitoring metrics
      await Metric.deleteMany({
        server: server._id
      }).session(session);

      // Delete associated alerts
      await Alert.deleteMany({
        server: server._id
      }).session(session);

      // Delete server
      await Server.findByIdAndDelete(server._id).session(session);
    });

    // Record deletion activity after transaction succeeds
    await logActivity({
      userId: req.user?.id,
      action: "SERVER_DELETED",
      description: `Server ${server.name} and its associated monitoring records were deleted`,
      resourceType: "Server",
      resourceId: server._id
    });

    return res.status(200).json({
      success: true,
      message: "Server and associated monitoring records deleted successfully"
    });

  } catch (error) {
    console.error("Delete server:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to delete server"
    });

  } finally {
    await session.endSession();
  }
};
