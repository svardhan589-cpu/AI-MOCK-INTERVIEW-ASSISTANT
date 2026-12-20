
const express = require("express");
const mongoose = require("mongoose");

const User = require("../models/User");
const Interview = require("../models/Interview");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const router = express.Router();

// Protect every admin route
router.use(protect, adminOnly);

// Search helper
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Pagination helper
const getPagination = (req) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, parseInt(req.query.limit, 10) || 10)
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

// ==========================================
// 1. ADMIN DASHBOARD
// GET /api/admin/dashboard
// ==========================================

router.get("/dashboard", async (req, res) => {
  try {
    const [
      totalUsers,
      totalInterviews,
      completedInterviews,
      evaluatedInterviews,
      averageResult,
      recentUsers,
      recentInterviews,
    ] = await Promise.all([
      User.countDocuments(),

      Interview.countDocuments(),

      Interview.countDocuments({ completed: true }),

      Interview.countDocuments({ evaluated: true }),

      Interview.aggregate([
        { $match: { evaluated: true } },
        {
          $group: {
            _id: null,
            averageScore: { $avg: "$totalScore" },
          },
        },
      ]),

      User.find()
        .select("-password")
        .sort({ createdAt: -1 })
        .limit(5),

      Interview.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const averageScore = averageResult.length
      ? Number(averageResult[0].averageScore.toFixed(2))
      : 0;

    res.status(200).json({
      message: "Admin dashboard data fetched successfully",

      statistics: {
        totalUsers,
        totalInterviews,
        completedInterviews,
        evaluatedInterviews,
        pendingInterviews: totalInterviews - evaluatedInterviews,
        averageScore,
      },

      recentUsers,
      recentInterviews,
    });
  } catch (error) {
    console.error("Admin Dashboard Error:", error.message);

    res.status(500).json({
      message: "Failed to fetch dashboard data.",
    });
  }
});

// ==========================================
// 2. GET ALL USERS
// GET /api/admin/users
// ==========================================

router.get("/users", async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req);
    const search = req.query.search?.trim();

    const filter = {};

    if (search) {
      const safeSearch = escapeRegex(search);

      filter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { email: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const [users, totalUsers] = await Promise.all([
      User.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      User.countDocuments(filter),
    ]);

    res.status(200).json({
      message: "Users fetched successfully",
      users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalUsers / limit),
        totalUsers,
        limit,
      },
    });
  } catch (error) {
    console.error("Admin Users Error:", error.message);

    res.status(500).json({
      message: "Failed to fetch users.",
    });
  }
});

// ==========================================
// 3. GET SINGLE USER DETAILS
// GET /api/admin/users/:id
// ==========================================

router.get("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const [totalInterviews, completedInterviews] = await Promise.all([
      Interview.countDocuments({ user: id }),
      Interview.countDocuments({
        user: id,
        completed: true,
      }),
    ]);

    res.status(200).json({
      message: "User details fetched successfully",
      user,
      statistics: {
        totalInterviews,
        completedInterviews,
      },
    });
  } catch (error) {
    console.error("Admin User Details Error:", error.message);

    res.status(500).json({
      message: "Failed to fetch user details.",
    });
  }
});

// ==========================================
// 4. GET ALL INTERVIEWS
// GET /api/admin/interviews
// ==========================================

router.get("/interviews", async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req);

    const search = req.query.search?.trim();
    const { completed, evaluated, interviewType } = req.query;

    const filter = {};

    if (search) {
      const safeSearch = escapeRegex(search);

      filter.jobRole = {
        $regex: safeSearch,
        $options: "i",
      };
    }

    if (completed === "true") filter.completed = true;
    if (completed === "false") filter.completed = false;

    if (evaluated === "true") filter.evaluated = true;
    if (evaluated === "false") filter.evaluated = false;

    if (interviewType) {
      filter.interviewType = interviewType;
    }

    const [interviews, totalInterviews] = await Promise.all([
      Interview.find(filter)
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Interview.countDocuments(filter),
    ]);

    res.status(200).json({
      message: "Interviews fetched successfully",
      interviews,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalInterviews / limit),
        totalInterviews,
        limit,
      },
    });
  } catch (error) {
    console.error("Admin Interviews Error:", error.message);

    res.status(500).json({
      message: "Failed to fetch interviews.",
    });
  }
});

// ==========================================
// 5. GET SINGLE INTERVIEW DETAILS
// GET /api/admin/interviews/:id
// ==========================================

router.get("/interviews/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid interview ID.",
      });
    }

    const interview = await Interview.findById(id)
      .populate("user", "name email");

    if (!interview) {
      return res.status(404).json({
        message: "Interview not found.",
      });
    }

    res.status(200).json({
      message: "Interview details fetched successfully",
      interview,
    });
  } catch (error) {
    console.error("Admin Interview Details Error:", error.message);

    res.status(500).json({
      message: "Failed to fetch interview details.",
    });
  }
});

// ==========================================
// 6. ADMIN ANALYTICS
// GET /api/admin/analytics
// ==========================================

router.get("/analytics", async (req, res) => {
  try {
    const [
      totalUsers,
      totalInterviews,
      completedInterviews,
      evaluatedInterviews,
      scoreStatistics,
      interviewTypeStatistics,
    ] = await Promise.all([
      User.countDocuments(),

      Interview.countDocuments(),

      Interview.countDocuments({ completed: true }),

      Interview.countDocuments({ evaluated: true }),

      Interview.aggregate([
        { $match: { evaluated: true } },
        {
          $group: {
            _id: null,
            averageScore: { $avg: "$totalScore" },
            highestScore: { $max: "$totalScore" },
            lowestScore: { $min: "$totalScore" },
          },
        },
      ]),

      Interview.aggregate([
        {
          $group: {
            _id: "$interviewType",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),
    ]);

    const scores = scoreStatistics[0] || {
      averageScore: 0,
      highestScore: 0,
      lowestScore: 0,
    };

    const completionRate = totalInterviews
      ? Number(
          ((completedInterviews / totalInterviews) * 100).toFixed(2)
        )
      : 0;

    res.status(200).json({
      message: "Admin analytics fetched successfully",

      overview: {
        totalUsers,
        totalInterviews,
        completedInterviews,
        evaluatedInterviews,
        pendingInterviews: totalInterviews - evaluatedInterviews,
        completionRate,
      },

      performance: {
        averageScore: Number(scores.averageScore.toFixed(2)),
        highestScore: scores.highestScore,
        lowestScore: scores.lowestScore,
      },

      interviewTypeStatistics,
    });
  } catch (error) {
    console.error("Admin Analytics Error:", error.message);

    res.status(500).json({
      message: "Failed to fetch analytics.",
    });
  }
});

module.exports = router;
