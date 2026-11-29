const express = require("express");
const router = express.Router();

const {
  getWorkflows,
  createWorkflow,
  toggleWorkflow,
  runWorkflow,
  deleteWorkflow,
  getStats,
} = require("../controllers/workflowController");

// Stats route
router.get("/stats", getStats);

// Workflow CRUD routes
router.get("/", getWorkflows);
router.post("/", createWorkflow);
router.patch("/:id/toggle", toggleWorkflow);
router.post("/:id/run", runWorkflow);
router.delete("/:id", deleteWorkflow);

module.exports = router;
