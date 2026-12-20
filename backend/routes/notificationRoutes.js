
const express = require("express");
const mongoose = require("mongoose");

const Notification = require("../models/Notification");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

// GET /api/notifications
router.get("/", async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(req.query.limit) || 20)
    );

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find({ user: req.userId })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Notification.countDocuments({ user: req.userId }),

      Notification.countDocuments({
        user: req.userId,
        readAt: null,
      }),
    ]);

    res.status(200).json({
      message: "Notifications fetched successfully.",
      notifications,
      unreadCount,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalNotifications: total,
      },
    });
  } catch (error) {
    console.error("Notification Fetch Error:", error);

    res.status(500).json({
      message: "Failed to fetch notifications.",
    });
  }
});

// GET /api/notifications/unread-count
router.get("/unread-count", async (req, res) => {
  try {
    const unreadCount = await Notification.countDocuments({
      user: req.userId,
      readAt: null,
    });

    res.status(200).json({ unreadCount });
  } catch (error) {
    console.error("Unread Count Error:", error);

    res.status(500).json({
      message: "Failed to fetch unread count.",
    });
  }
});

// PATCH /api/notifications/read-all
router.patch("/read-all", async (req, res) => {
  try {
    const result = await Notification.updateMany(
      {
        user: req.userId,
        readAt: null,
      },
      {
        $set: { readAt: new Date() },
      }
    );

    res.status(200).json({
      message: "All notifications marked as read.",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Mark All Read Error:", error);

    res.status(500).json({
      message: "Failed to mark notifications as read.",
    });
  }
});

// PATCH /api/notifications/:id/read
router.patch("/:id/read", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid notification ID.",
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: id,
        user: req.userId,
      },
      {
        $set: { readAt: new Date() },
      },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found.",
      });
    }

    res.status(200).json({
      message: "Notification marked as read.",
      notification,
    });
  } catch (error) {
    console.error("Mark Read Error:", error);

    res.status(500).json({
      message: "Failed to mark notification as read.",
    });
  }
});

// DELETE /api/notifications/:id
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
      user: req.userId,
    });

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found.",
      });
    }

    res.status(200).json({
      message: "Notification deleted successfully.",
    });
  } catch (error) {
    console.error("Notification Delete Error:", error);

    res.status(500).json({
      message: "Failed to delete notification.",
    });
  }
});

module.exports = router;
