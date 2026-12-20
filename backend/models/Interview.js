const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    interviewType: {
      type: String,
      required: true,
    },

    experience: {
      type: String,
      required: true,
    },

    difficulty: {
      type: String,
      required: true,
    },

    jobRole: {
      type: String,
      required: true,
    },

    techStack: {
      type: String,
      default: "",
    },

    questions: [
      {
        questionNumber: {
          type: Number,
          required: true,
        },

        question: {
          type: String,
          required: true,
        },

        topic: {
          type: String,
          default: "General",
        },

        answer: {
          type: String,
          default: "",
        },

        score: {
          type: Number,
          default: null,
          min: 0,
          max: 10,
        },

        feedback: {
          type: String,
          default: "",
        },

        strengths: {
          type: [String],
          default: [],
        },

        improvements: {
          type: [String],
          default: [],
        },
      },
    ],

    totalScore: {
      type: Number,
      default: 0,
    },

    overallFeedback: {
      type: String,
      default: "",
    },

    strengths: {
      type: [String],
      default: [],
    },

    improvements: {
      type: [String],
      default: [],
    },

    evaluated: {
      type: Boolean,
      default: false,
    },

    evaluatedAt: {
      type: Date,
      default: null,
    },

    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Interview = mongoose.model("Interview", interviewSchema);

module.exports = Interview;