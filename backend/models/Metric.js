
import mongoose from "mongoose";

const metricSchema = new mongoose.Schema(
  {
    server: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Server",
      required: true
    },
    cpu: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    memory: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    disk: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    uptime: {
      type: Number,
      required: true,
      min: 0
    },
    source: {
      type: String,
      enum: ["simulated", "agent"],
      default: "simulated"
    }
  },
  { timestamps: true }
);

metricSchema.index({ server: 1, createdAt: -1 });

const Metric = mongoose.model("Metric", metricSchema);

export default Metric;
