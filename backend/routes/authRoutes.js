const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  getMe,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// Authentication routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);

// Test endpoint for quick sanity checking
router.get("/status", (req, res) => {
  res.json({ message: "Auth service is running" });
});

router.post("/register-test", (req, res) => {
  res.json({ message: "Auth route is working!" });
});

module.exports = router;
