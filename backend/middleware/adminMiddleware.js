
const mongoose = require("mongoose");
const User = require("../models/User");

const adminOnly = async (req, res, next) => {
  try {
    // Check authenticated user ID
    if (
      !req.userId ||
      !mongoose.Types.ObjectId.isValid(req.userId)
    ) {
      return res.status(401).json({
        message: "Unauthorized. Invalid user identity.",
      });
    }

    // Find user without retrieving password
    const user = await User.findById(req.userId)
      .select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User not found. Access denied.",
      });
    }

    // Check administrator role
    if (user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin privileges required.",
      });
    }

    // Attach verified admin details
    req.admin = user;

    next();
  } catch (error) {
    console.error(
      "Admin Authorization Error:",
      error.message
    );

    return res.status(500).json({
      message: "Admin authorization failed.",
    });
  }
};

module.exports = adminOnly;
