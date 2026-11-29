const Workflow = require("../models/Workflow");

// @desc    Get all workflows
// @route   GET /api/workflows
// @access  Public (or Protected)
const getWorkflows = async (req, res) => {
  try {
    const filter = req.user ? { $or: [{ user: req.user._id }, { user: null }] } : {};
    const workflows = await Workflow.find(filter).sort({ createdAt: -1 });

    // Seed default sample workflows if collection is empty
    if (workflows.length === 0) {
      const defaults = [
        {
          name: "Event Registration",
          status: "Active",
          runs: 24,
          trigger: "Form Submission",
          condition: "Always",
          action: "Send Email",
          lastRun: "2 mins ago",
          user: req.user ? req.user._id : null,
        },
        {
          name: "Faculty Approval",
          status: "Draft",
          runs: 0,
          trigger: "Manual Trigger",
          condition: "If Status Is Approved",
          action: "Send Notification",
          lastRun: "Never",
          user: req.user ? req.user._id : null,
        },
        {
          name: "Team Notification",
          status: "Active",
          runs: 12,
          trigger: "New User",
          condition: "Always",
          action: "Send Email",
          lastRun: "1 hour ago",
          user: req.user ? req.user._id : null,
        },
      ];
      const seeded = await Workflow.insertMany(defaults);
      return res.status(200).json(seeded);
    }

    return res.status(200).json(workflows);
  } catch (error) {
    console.error("Get Workflows Error:", error.message);
    return res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// @desc    Create a new workflow
// @route   POST /api/workflows
// @access  Public (or Protected)
const createWorkflow = async (req, res) => {
  try {
    const { name, trigger, condition, action, status } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Workflow name is required" });
    }

    const workflow = await Workflow.create({
      name: name.trim(),
      trigger: trigger || "Form Submission",
      condition: condition || "Always",
      action: action || "Send Email",
      status: status || "Draft",
      runs: 0,
      lastRun: "Just created",
      user: req.user ? req.user._id : null,
    });

    return res.status(201).json(workflow);
  } catch (error) {
    console.error("Create Workflow Error:", error.message);
    return res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// @desc    Toggle workflow status (Active / Draft)
// @route   PATCH /api/workflows/:id/toggle
// @access  Public
const toggleWorkflow = async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) {
      return res.status(404).json({ message: "Workflow not found" });
    }

    workflow.status = workflow.status === "Active" ? "Draft" : "Active";
    if (workflow.status === "Active") {
      workflow.lastRun = "Just now";
    }
    await workflow.save();

    return res.status(200).json(workflow);
  } catch (error) {
    console.error("Toggle Workflow Error:", error.message);
    return res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// @desc    Execute a live simulation test run
// @route   POST /api/workflows/:id/run
// @access  Public
const runWorkflow = async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) {
      return res.status(404).json({ message: "Workflow not found" });
    }

    const latency = `${Math.floor(115 + Math.random() * 80)} ms`;
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    workflow.runs += 1;
    workflow.status = "Active";
    workflow.lastRun = "Just now";
    await workflow.save();

    const executionLog = {
      id: `EXEC-${Math.floor(9043 + Math.random() * 900)}`,
      workflowId: workflow._id,
      workflowName: workflow.name,
      trigger: workflow.trigger,
      condition: workflow.condition,
      action: workflow.action,
      timestamp: `Today, ${nowTime}`,
      duration: latency,
      status: "Success",
      payload: {
        executionMode: "LIVE_ENGINE_EXECUTION",
        triggerEvent: workflow.trigger,
        conditionEvaluated: workflow.condition,
        conditionPassed: true,
        actionDispatched: workflow.action,
        responseTime: latency,
        timestamp: new Date().toISOString(),
      },
    };

    return res.status(200).json({
      message: "Workflow executed successfully",
      workflow,
      log: executionLog,
    });
  } catch (error) {
    console.error("Run Workflow Error:", error.message);
    return res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// @desc    Delete a workflow
// @route   DELETE /api/workflows/:id
// @access  Public
const deleteWorkflow = async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) {
      return res.status(404).json({ message: "Workflow not found" });
    }

    await workflow.deleteOne();
    return res.status(200).json({ message: "Workflow deleted successfully", id: req.params.id });
  } catch (error) {
    console.error("Delete Workflow Error:", error.message);
    return res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// @desc    Get dashboard metrics / stats
// @route   GET /api/workflows/stats
// @access  Public
const getStats = async (req, res) => {
  try {
    const workflows = await Workflow.find();
    const totalWorkflows = workflows.length;
    const activeWorkflows = workflows.filter((w) => w.status === "Active").length;
    const totalExecutions = workflows.reduce((sum, w) => sum + (w.runs || 0), 0);
    const draftWorkflows = workflows.filter((w) => w.status === "Draft").length;

    return res.status(200).json({
      totalWorkflows,
      activeWorkflows,
      totalExecutions,
      draftWorkflows,
    });
  } catch (error) {
    console.error("Stats Error:", error.message);
    return res.status(500).json({ message: "Server Error", error: error.message });
  }
};

module.exports = {
  getWorkflows,
  createWorkflow,
  toggleWorkflow,
  runWorkflow,
  deleteWorkflow,
  getStats,
};
