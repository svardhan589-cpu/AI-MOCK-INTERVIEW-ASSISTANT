
const express = require("express");
const mongoose = require("mongoose");

const User = require("../models/User");
const Notification = require("../models/Notification");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const router = express.Router();

// All routes require authentication and admin access.
router.use(protect, adminOnly);

// ============================================
// GET /api/admin/notifications/users
// Search registered users
// ============================================

router.get("/users", async (req, res) => {
  try {
    const search = String(req.query.search || "").trim();

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(req.query.limit) || 20)
    );

    const filter = {
      role: "user",
    };

    if (search) {
      const safeSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(safeSearch, "i");

      filter.$or = [
        { name: regex },
        { email: regex },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("_id name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    res.status(200).json({
      message: "Users fetched successfully.",
      users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalUsers: total,
      },
    });
  } catch (error) {
    console.error("Admin User Search Error:", error);

    res.status(500).json({
      message: "Failed to fetch users.",
    });
  }
});

// ============================================
// POST /api/admin/notifications/announcement
// Send announcement to all, one or multiple users
// ============================================

router.post("/announcement", async (req, res) => {
  try {
    const {
      title,
      message,
      recipient,
      userId,
      userIds,
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 120 ||
      typeof message !== "string" ||
      !message.trim() ||
      message.trim().length > 1000
    ) {
      return res.status(400).json({
        message: "Valid title and message are required.",
      });
    }

    if (
      !["all", "individual", "multiple"].includes(recipient)
    ) {
      return res.status(400).json({
        message: "Invalid recipient type.",
      });
    }

    let users = [];

    // Send to all registered normal users.
    if (recipient === "all") {
      users = await User.find({
        role: "user",
      }).select("_id");
    }

    // Send to one user.
    else if (recipient === "individual") {
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({
          message: "A valid user ID is required.",
        });
      }

      const user = await User.findOne({
        _id: userId,
        role: "user",
      }).select("_id");

      if (!user) {
        return res.status(404).json({
          message: "User not found.",
        });
      }

      users = [user];
    }

    // Send to multiple selected users.
    else if (recipient === "multiple") {
      if (
        !Array.isArray(userIds) ||
        userIds.length === 0 ||
        userIds.length > 500
      ) {
        return res.status(400).json({
          message: "Select between 1 and 500 users.",
        });
      }

      const invalidIds = userIds.filter(
        (id) => !mongoose.Types.ObjectId.isValid(id)
      );

      if (invalidIds.length > 0) {
        return res.status(400).json({
          message: "One or more user IDs are invalid.",
        });
      }

      const uniqueIds = [
        ...new Set(userIds.map(String)),
      ];

      users = await User.find({
        _id: { $in: uniqueIds },
        role: "user",
      }).select("_id");

      if (users.length !== uniqueIds.length) {
        return res.status(400).json({
          message: "One or more selected users were not found.",
        });
      }
    }

    if (users.length === 0) {
      return res.status(200).json({
        message: "No users available to receive the announcement.",
        recipientCount: 0,
      });
    }

    const notifications = users.map((user) => ({
      user: user._id,
      title: title.trim(),
      message: message.trim(),
      type: "announcement",
      metadata: {
        sentBy: req.userId,
        recipientType: recipient,
      },
    }));

    const result = await Notification.insertMany(
      notifications,
      { ordered: true }
    );

    res.status(201).json({
      message: "Announcement sent successfully.",
      recipientCount: result.length,
    });
  } catch (error) {
    console.error("Admin Announcement Error:", error);

    res.status(500).json({
      message: "Failed to send announcement.",
    });
  }
});

// ============================================
// POST /api/admin/notifications/achievement
// Manually award an achievement
// ============================================

router.post("/achievement", async (req, res) => {
  try {
    const {
      userId,
      title,
      message,
      achievementKey,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "A valid user ID is required.",
      });
    }

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 120 ||
      typeof message !== "string" ||
      !message.trim() ||
      message.trim().length > 1000
    ) {
      return res.status(400).json({
        message: "Valid title and message are required.",
      });
    }

    if (
      achievementKey !== undefined &&
      (
        typeof achievementKey !== "string" ||
        !/^[a-zA-Z0-9_-]{1,80}$/.test(achievementKey)
      )
    ) {
      return res.status(400).json({
        message: "Invalid achievement key.",
      });
    }

    const user = await User.findOne({
      _id: userId,
      role: "user",
    }).select("_id");

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const notificationData = {
      user: user._id,
      title: title.trim(),
      message: message.trim(),
      type: "achievement",
      metadata: {
        awardedBy: req.userId,
        manuallyAwarded: true,
      },
    };

    if (achievementKey) {
      notificationData.dedupeKey =
        `admin-achievement-${achievementKey}`;
    }

    const notification = await Notification.create(
      notificationData
    );

    res.status(201).json({
      message: "Achievement awarded successfully.",
      notification,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This achievement has already been awarded.",
      });
    }

    console.error("Admin Achievement Error:", error);

    res.status(500).json({
      message: "Failed to award achievement.",
    });
  }
});

// ============================================
// GET /api/admin/notifications/history
// Get notification history
// ============================================

router.get("/history", async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number(req.query.limit) || 20)
    );

    const type = req.query.type;

    const filter = {
      "metadata.sentBy": req.userId,
    };

    if (
      type &&
      ["announcement", "achievement", "system"].includes(type)
    ) {
      filter.type = type;
    }

    const [notifications, total] = await Promise.all([
      Notification.find(filter)
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Notification.countDocuments(filter),
    ]);

    res.status(200).json({
      message: "Notification history fetched successfully.",
      notifications,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalNotifications: total,
      },
    });
  } catch (error) {
    console.error("Admin Notification History Error:", error);

    res.status(500).json({
      message: "Failed to fetch notification history.",
    });
  }
});

// ============================================
// DELETE /api/admin/notifications/bulk
// Delete multiple selected notifications
// ============================================

router.delete("/bulk", async (req, res) => {
  try {
    const { notificationIds } = req.body;

    // Validate notification IDs array.
    if (
      !Array.isArray(notificationIds) ||
      notificationIds.length === 0 ||
      notificationIds.length > 100
    ) {
      return res.status(400).json({
        message: "Select between 1 and 100 notifications.",
      });
    }

    // Validate every notification ID.
    const invalidIds = notificationIds.filter(
      (id) => !mongoose.Types.ObjectId.isValid(id)
    );

    if (invalidIds.length > 0) {
      return res.status(400).json({
        message: "One or more notification IDs are invalid.",
      });
    }

    // Remove duplicate IDs.
    const uniqueIds = [
      ...new Set(notificationIds.map(String)),
    ];

    // Delete only notifications created by this admin.
    const result = await Notification.deleteMany({
      _id: { $in: uniqueIds },
      "metadata.sentBy": req.userId,
    });

    res.status(200).json({
      message: "Notifications deleted successfully.",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Admin Bulk Notification Delete Error:", error);

    res.status(500).json({
      message: "Failed to delete notifications.",
    });
  }
});

// ============================================
// DELETE /api/admin/notifications/:id
// Delete an individual notification
// ============================================

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid notification ID.",
      });
    }

    const notification = await Notification.findOneAndDelete({
      _id: id,
      "metadata.sentBy": req.userId,
    });

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found or you cannot delete it.",
      });
    }

    res.status(200).json({
      message: "Notification deleted successfully.",
    });
  } catch (error) {
    console.error("Admin Notification Delete Error:", error);

    res.status(500).json({
      message: "Failed to delete notification.",
    });
  }
});

module.exports = router;
