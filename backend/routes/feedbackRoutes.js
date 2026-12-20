
const express = require("express");
const mongoose = require("mongoose");

const Feedback = require("../models/Feedback");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const router = express.Router();

const validCategories = [
  "General Feedback",
  "Bug Report",
  "Feature Request",
  "UI/UX Suggestion",
];

// ==========================================
// USER: SUBMIT FEEDBACK
// POST /api/feedback
// ==========================================

router.post("/", protect, async (req, res) => {
  try {
    const { rating, category, subject, message } = req.body;

    if (
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5
    ) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5.",
      });
    }

    if (!validCategories.includes(category)) {
      return res.status(400).json({
        message: "Please select a valid feedback category.",
      });
    }

    if (
      typeof subject !== "string" ||
      subject.trim().length < 3 ||
      subject.trim().length > 100
    ) {
      return res.status(400).json({
        message: "Subject must contain 3 to 100 characters.",
      });
    }

    if (
      typeof message !== "string" ||
      message.trim().length < 10 ||
      message.trim().length > 2000
    ) {
      return res.status(400).json({
        message: "Message must contain 10 to 2000 characters.",
      });
    }

    const feedback = await Feedback.create({
      user: req.userId,
      rating: Number(rating),
      category,
      subject: subject.trim(),
      message: message.trim(),
    });

    return res.status(201).json({
      message: "Feedback submitted successfully!",
      feedback,
    });
  } catch (error) {
    console.error("Submit Feedback Error:", error.message);

    return res.status(500).json({
      message: "Failed to submit feedback.",
    });
  }
});

// ==========================================
// USER: VIEW OWN FEEDBACK
// GET /api/feedback/my
// ==========================================

router.get("/my", protect, async (req, res) => {
  try {
    const feedback = await Feedback.find({
      user: req.userId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      count: feedback.length,
      feedback,
    });
  } catch (error) {
    console.error("Get My Feedback Error:", error.message);

    return res.status(500).json({
      message: "Failed to retrieve your feedback.",
    });
  }
});

// ==========================================
// ADMIN: VIEW ALL FEEDBACK
// GET /api/feedback
// ==========================================

router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const { category, status, search, rating } = req.query;

    const filter = {};

    if (category) {
      if (!validCategories.includes(category)) {
        return res.status(400).json({
          message: "Invalid feedback category.",
        });
      }

      filter.category = category;
    }

    if (status) {
      if (!["Pending", "In Progress", "Resolved"].includes(status)) {
        return res.status(400).json({
          message: "Invalid feedback status.",
        });
      }

      filter.status = status;
    }

    if (rating !== undefined) {
      const parsedRating = Number(rating);

      if (
        !Number.isInteger(parsedRating) ||
        parsedRating < 1 ||
        parsedRating > 5
      ) {
        return res.status(400).json({
          message: "Invalid rating filter.",
        });
      }

      filter.rating = parsedRating;
    }

    if (search && search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const matchingUsers = await mongoose
        .model("User")
        .find({
          $or: [
            { name: { $regex: escapedSearch, $options: "i" } },
            { email: { $regex: escapedSearch, $options: "i" } },
          ],
        })
        .select("_id");

      filter.$or = [
        { subject: { $regex: escapedSearch, $options: "i" } },
        { message: { $regex: escapedSearch, $options: "i" } },
        { category: { $regex: escapedSearch, $options: "i" } },
        { user: { $in: matchingUsers.map((user) => user._id) } },
      ];
    }

    const feedback = await Feedback.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    const total = await Feedback.countDocuments();

    const averageResult = await Feedback.aggregate([
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
        },
      },
    ]);

    const pending = await Feedback.countDocuments({
      status: "Pending",
    });

    const inProgress = await Feedback.countDocuments({
      status: "In Progress",
    });

    const resolved = await Feedback.countDocuments({
      status: "Resolved",
    });

    return res.status(200).json({
      total,
      filteredCount: feedback.length,
      averageRating: averageResult.length
        ? Number(averageResult[0].averageRating.toFixed(1))
        : 0,
      pending,
      inProgress,
      resolved,
      feedback,
    });
  } catch (error) {
    console.error("Get All Feedback Error:", error.message);

    return res.status(500).json({
      message: "Failed to retrieve feedback.",
    });
  }
});

// ==========================================
// ADMIN: UPDATE FEEDBACK STATUS
// PATCH /api/feedback/:id
// ==========================================

router.patch("/:id", protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid feedback ID.",
      });
    }

    const allowedStatuses = [
      "Pending",
      "In Progress",
      "Resolved",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid feedback status.",
      });
    }

    const feedback = await Feedback.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    ).populate("user", "name email");

    if (!feedback) {
      return res.status(404).json({
        message: "Feedback not found.",
      });
    }

    return res.status(200).json({
      message: "Feedback status updated successfully.",
      feedback,
    });
  } catch (error) {
    console.error("Update Feedback Error:", error.message);

    return res.status(500).json({
      message: "Failed to update feedback status.",
    });
  }
});

// ==========================================
// ADMIN: DELETE FEEDBACK
// DELETE /api/feedback/:id
// ==========================================

router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid feedback ID.",
      });
    }

    const feedback = await Feedback.findByIdAndDelete(id);

    if (!feedback) {
      return res.status(404).json({
        message: "Feedback not found.",
      });
    }

    return res.status(200).json({
      message: "Feedback deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Feedback Error:", error.message);

    return res.status(500).json({
      message: "Failed to delete feedback.",
    });
  }
});

module.exports = router;
