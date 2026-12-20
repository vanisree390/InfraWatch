
import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
  {
    server: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Server",
      required: true
    },

    metricType: {
      type: String,
      enum: ["CPU", "Memory", "Disk"],
      required: true
    },

    value: {
      type: Number,
      required: true
    },

    threshold: {
      type: Number,
      default: 90
    },

    severity: {
      type: String,
      enum: ["Warning", "Critical"],
      default: "Warning"
    },

    message: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: ["Active", "Acknowledged", "Resolved"],
      default: "Active"
    },

    acknowledgedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    acknowledgedAt: {
      type: Date,
      default: null
    },

    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    resolvedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

alertSchema.index({ server: 1, createdAt: -1 });

const Alert = mongoose.model("Alert", alertSchema);

export default Alert;
