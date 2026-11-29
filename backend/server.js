const express = require("express");
const cors = require("cors");
const path = require("path");

// Load environment variables from backend directory
require("dotenv").config({ path: path.resolve(__dirname, ".env") });

const connectDB = require("./config/db");
const User = require("./models/User");
const authRoutes = require("./routes/authRoutes");
const workflowRoutes = require("./routes/workflowRoutes");

const app = express();

// CORS configuration supporting Vite client and generic clients
const allowedOrigins = [
  process.env.CLIENT_URL || "http://localhost:5173",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3000",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true); // Permissive in dev
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/workflows", workflowRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "FlowOps API is healthy and running",
    timestamp: new Date().toISOString(),
  });
});

// Root welcome endpoint
app.get("/", (req, res) => {
  res.send("FlowOps Backend is Running!");
});

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Internal Server Error:", err.message);
  res.status(err.status || 500).json({
    message: err.message || "Internal Server Error",
  });
});

const PORT = process.env.PORT || 5000;

// Start server
connectDB().then(async (connected) => {
  if (connected) {
    try {
      await User.init();
      console.log("Database connection & User uniqueness indexes ready.");
    } catch (idxErr) {
      console.warn("Index initialization notice:", idxErr.message);
    }
  } else {
    console.warn("Server starting, but Database is connecting or offline.");
  }
  app.listen(PORT, () => {
    console.log(`FlowOps Server running on http://localhost:${PORT}`);
  });
});

module.exports = app;
