const mongoose = require("mongoose");

const workflowSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Workflow name is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["Active", "Draft"],
      default: "Draft",
    },
    runs: {
      type: Number,
      default: 0,
    },
    trigger: {
      type: String,
      required: true,
      default: "Form Submission",
    },
    condition: {
      type: String,
      required: true,
      default: "Always",
    },
    action: {
      type: String,
      required: true,
      default: "Send Email",
    },
    lastRun: {
      type: String,
      default: "Never",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

const Workflow = mongoose.model("Workflow", workflowSchema);

module.exports = Workflow;
