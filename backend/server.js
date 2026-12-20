
const dns = require("node:dns");

// Configure Google DNS
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Database connection
const connectDB = require("./config/db");

// Existing routes
const authRoutes = require("./routes/authRoutes");
const interviewRoutes = require("./routes/interviewRoutes");
const adminRoutes = require("./routes/adminRoutes");

// Notification routes
const notificationRoutes = require("./routes/notificationRoutes");
const adminNotificationRoutes = require("./routes/adminNotificationRoutes");

// Feedback routes
const feedbackRoutes = require("./routes/feedbackRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health Check API
app.get("/", (req, res) => {
  res.send("AI Mock Interview Assistant Backend is Running!");
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// AI Interview Routes
app.use("/api/interviews", interviewRoutes);

// Admin Portal Routes
app.use("/api/admin", adminRoutes);

// User Notification Routes
app.use("/api/notifications", notificationRoutes);

// Admin Notification Routes
app.use("/api/admin/notifications", adminNotificationRoutes);

// User Feedback Routes
app.use("/api/feedback", feedbackRoutes);

// Server Port
const PORT = process.env.PORT || 5000;

// Start Server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Network URL: http://192.168.1.8:${PORT}`);
    });
  } catch (error) {
    console.error("Server Startup Error:", error.message);
    process.exit(1);
  }
};

startServer();
