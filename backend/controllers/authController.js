const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Helper to generate JWT token
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || "flowops_secure_jwt_secret_key_2026_super_safe",
    { expiresIn: "30d" }
  );
};

// Helper to validate password complexity
const validatePasswordComplexity = (password) => {
  if (!password || typeof password !== "string") {
    return "Password is required.";
  }
  if (password.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  if (!/[a-zA-Z]/.test(password)) {
    return "Password must contain at least one letter (A-Z or a-z).";
  }
  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one digit (0-9).";
  }
  return null;
};

// Helper to validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(String(email).trim());
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Check all required fields are present
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please fill all required fields: name, email, and password.",
      });
    }

    const trimmedName = String(name).trim();
    const normalizedEmail = String(email).toLowerCase().trim();

    // 2. Validate email format
    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        message: "Please provide a valid email address.",
      });
    }

    // 3. Validate password complexity requirements
    const passwordError = validatePasswordComplexity(password);
    if (passwordError) {
      return res.status(400).json({
        message: passwordError,
      });
    }

    // 4. Case-insensitive email uniqueness check
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        message: "This email is already registered. Please login with your existing account.",
      });
    }

    // 5. Secure password hashing with bcrypt
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 6. Create user in database (protected by DB-level unique index against race conditions)
    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = generateToken(user._id);

    // 7. Secure response - never return password
    return res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    // Database-level uniqueness constraint fallback (e.g. concurrent race condition)
    if (error.code === 11000 || (error.name === "MongoServerError" && error.code === 11000)) {
      return res.status(400).json({
        message: "This email is already registered. Please login with your existing account.",
      });
    }

    console.error("Register Error:", error.message);
    return res.status(500).json({
      message: "Server error during registration. Please try again later.",
      error: error.message,
    });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check all required fields are present
    if (!email || !password) {
      return res.status(400).json({
        message: "Please enter both email and password.",
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    // 2. Validate email format
    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    // 3. Verify user exists in database (No unregistered login allowed)
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({
        message: "No account found with this email. Please check your email or create a new account.",
      });
    }

    // 4. Verify password against hashed password in database
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Incorrect password. Please verify your credentials and try again.",
      });
    }

    // 5. Issue JWT token
    const token = generateToken(user._id);

    // 6. Secure response - never return password
    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login Error:", error.message);
    return res.status(500).json({
      message: "Server error during login. Please try again later.",
      error: error.message,
    });
  }
};

// @desc    Get current logged in user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },
    });
  } catch (error) {
    console.error("GetMe Error:", error.message);
    return res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
};
