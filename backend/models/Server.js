
import mongoose from "mongoose";

const serverSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },

    hostname: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },

    ipAddress: {
      type: String,
      required: true,
      trim: true
    },

    environment: {
      type: String,
      enum: ["Development", "Testing", "Staging", "Production"],
      required: true
    },

    region: {
      type: String,
      required: true,
      trim: true
    },

    operatingSystem: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: ["Online", "Offline", "Warning"],
      default: "Online"
    },

    metrics: {
      cpu: { type: Number, default: 0 },
      memory: { type: Number, default: 0 },
      disk: { type: Number, default: 0 },
      uptime: { type: Number, default: 0 }
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

const Server = mongoose.model("Server", serverSchema);

export default Server;
