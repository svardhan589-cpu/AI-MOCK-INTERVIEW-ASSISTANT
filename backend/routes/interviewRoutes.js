
const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const Interview = require("../models/Interview");
const protect = require("../middleware/authMiddleware");

const {
  generateInterviewQuestions,
  evaluateInterviewAnswers,
} = require("../services/geminiService");

// Automatic achievement service
const {
  awardAutomaticAchievements,
} = require("../services/achievementService");

// Escape special characters in search input
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ========================================
// 1. GENERATE INTERVIEW QUESTIONS
// ========================================

router.post("/generate", protect, async (req, res) => {
  try {
    const {
      interviewType,
      experience,
      difficulty,
      jobRole,
      techStack,
    } = req.body;

    if (!interviewType || !experience || !difficulty || !jobRole) {
      return res.status(400).json({
        message: "Please provide all required interview details.",
      });
    }

    const preferences = {
      interviewType,
      experience,
      difficulty,
      jobRole: jobRole.trim(),
      techStack: techStack || "",
    };

    const generatedQuestions =
      await generateInterviewQuestions(preferences);

    if (
      !Array.isArray(generatedQuestions) ||
      generatedQuestions.length !== 10
    ) {
      return res.status(500).json({
        message: "Gemini did not generate exactly 10 questions.",
      });
    }

    const formattedQuestions = generatedQuestions.map((item, index) => ({
      questionNumber: index + 1,
      question:
        typeof item === "string" ? item : item.question,
      topic:
        typeof item === "string" ? "General" : item.topic || "General",
      answer: "",
      score: null,
      feedback: "",
      strengths: [],
      improvements: [],
    }));

    const interview = await Interview.create({
      user: req.userId,
      interviewType,
      experience,
      difficulty,
      jobRole: jobRole.trim(),
      techStack: techStack || "",
      questions: formattedQuestions,
    });

    return res.status(201).json({
      message: "Interview generated and saved successfully!",
      interviewId: interview._id,
      interview,
      questions: interview.questions,
    });
  } catch (error) {
    console.error("Interview Generation Error:", error);

    return res.status(500).json({
      message: "Failed to generate interview questions.",
      error: error.message,
    });
  }
});

// ========================================
// 2. SAVE INDIVIDUAL INTERVIEW ANSWER
// ========================================

router.put("/:id/answer", protect, async (req, res) => {
  try {
    const { id } = req.params;
    const { questionNumber, answer } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid interview ID.",
      });
    }

    if (
      !Number.isInteger(questionNumber) ||
      questionNumber < 1 ||
      typeof answer !== "string"
    ) {
      return res.status(400).json({
        message: "Valid question number and answer are required.",
      });
    }

    const interview = await Interview.findOne({
      _id: id,
      user: req.userId,
    });

    if (!interview) {
      return res.status(404).json({
        message: "Interview not found.",
      });
    }

    if (interview.evaluated) {
      return res.status(400).json({
        message: "Evaluated interviews cannot be modified.",
      });
    }

    const question = interview.questions.find(
      (q) => q.questionNumber === questionNumber
    );

    if (!question) {
      return res.status(404).json({
        message: "Question not found.",
      });
    }

    question.answer = answer;

    await interview.save();

    return res.status(200).json({
      message: "Answer saved successfully!",
      interviewId: interview._id,
      questionNumber,
      answer: question.answer,
    });
  } catch (error) {
    console.error("Save Answer Error:", error);

    return res.status(500).json({
      message: "Failed to save answer.",
      error: error.message,
    });
  }
});

// ========================================
// 3. SAVE ALL INTERVIEW ANSWERS
// ========================================

router.put("/:id/answers", protect, async (req, res) => {
  try {
    const { id } = req.params;
    const { answers } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid interview ID.",
      });
    }

    if (!Array.isArray(answers) || answers.length !== 10) {
      return res.status(400).json({
        message: "Exactly 10 interview answers are required.",
      });
    }

    const interview = await Interview.findOne({
      _id: id,
      user: req.userId,
    });

    if (!interview) {
      return res.status(404).json({
        message: "Interview not found.",
      });
    }

    if (interview.evaluated) {
      return res.status(400).json({
        message: "Evaluated interviews cannot be modified.",
      });
    }

    const submittedQuestionNumbers = new Set();

    for (const item of answers) {
      if (
        !Number.isInteger(item.questionNumber) ||
        item.questionNumber < 1 ||
        typeof item.answer !== "string"
      ) {
        return res.status(400).json({
          message: "Invalid question number or answer.",
        });
      }

      if (submittedQuestionNumbers.has(item.questionNumber)) {
        return res.status(400).json({
          message: "Duplicate question numbers are not allowed.",
        });
      }

      submittedQuestionNumbers.add(item.questionNumber);

      const questionExists = interview.questions.some(
        (q) => q.questionNumber === item.questionNumber
      );

      if (!questionExists) {
        return res.status(400).json({
          message: `Question ${item.questionNumber} not found.`,
        });
      }
    }

    for (const item of answers) {
      const question = interview.questions.find(
        (q) => q.questionNumber === item.questionNumber
      );

      question.answer = item.answer;
    }

    interview.completed = true;

    await interview.save();

    return res.status(200).json({
      message: "All interview answers saved successfully!",
      interviewId: interview._id,
      completed: interview.completed,
      questions: interview.questions,
    });
  } catch (error) {
    console.error("Save All Answers Error:", error);

    return res.status(500).json({
      message: "Failed to save interview answers.",
      error: error.message,
    });
  }
});

// ========================================
// 4. EVALUATE INTERVIEW ANSWERS USING AI
// ========================================

router.post("/:id/evaluate", protect, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid interview ID.",
      });
    }

    const interview = await Interview.findOne({
      _id: id,
      user: req.userId,
    });

    if (!interview) {
      return res.status(404).json({
        message: "Interview not found.",
      });
    }

    if (interview.evaluated) {
      return res.status(200).json({
        message: "Interview has already been evaluated.",
        alreadyEvaluated: true,
        interview,
      });
    }

    if (!interview.completed) {
      return res.status(400).json({
        message: "Please complete your interview before evaluation.",
      });
    }

    if (
      !Array.isArray(interview.questions) ||
      interview.questions.length !== 10
    ) {
      return res.status(400).json({
        message: "Interview must contain exactly 10 questions.",
      });
    }

    const unansweredQuestions = interview.questions.filter(
      (q) => !q.answer || !q.answer.trim()
    );

    if (unansweredQuestions.length > 0) {
      return res.status(400).json({
        message: "Please answer all 10 questions before evaluation.",
        unansweredQuestions: unansweredQuestions.map(
          (q) => q.questionNumber
        ),
      });
    }

    console.log(`Starting AI evaluation for interview ${id}`);

    const evaluation = await evaluateInterviewAnswers(interview);

    for (const item of evaluation.evaluations) {
      const question = interview.questions.find(
        (q) => q.questionNumber === item.questionNumber
      );

      if (!question) {
        throw new Error(
          `Evaluation missing for question ${item.questionNumber}`
        );
      }

      question.score = item.score;
      question.feedback = item.feedback;
      question.strengths = item.strengths;
      question.improvements = item.improvements;
    }

    const totalScore = interview.questions.reduce(
      (total, question) => total + question.score,
      0
    );

    interview.totalScore = Math.round(totalScore * 100) / 100;

    interview.overallFeedback = evaluation.overallFeedback;
    interview.strengths = evaluation.strengths;
    interview.improvements = evaluation.improvements;

    interview.evaluated = true;
    interview.evaluatedAt = new Date();

    await interview.save();

    // Award automatic achievements after successful evaluation
    await awardAutomaticAchievements(interview);

    console.log(`AI evaluation completed for interview ${id}`);

    return res.status(200).json({
      message: "Interview evaluated successfully!",
      interviewId: interview._id,
      evaluated: interview.evaluated,
      totalScore: interview.totalScore,
      overallFeedback: interview.overallFeedback,
      strengths: interview.strengths,
      improvements: interview.improvements,
      questions: interview.questions,
    });
  } catch (error) {
    console.error("Interview Evaluation Error:", error);

    return res.status(500).json({
      message: "Failed to evaluate interview answers.",
      error: error.message,
    });
  }
});

// ========================================
// 5. GET INTERVIEW HISTORY
// SEARCH + FILTER SUPPORT
// ========================================

router.get("/history", protect, async (req, res) => {
  try {
    const {
      search,
      interviewType,
      difficulty,
      experience,
      evaluated,
      completed,
    } = req.query;

    const filter = {
      user: req.userId,
    };

    // Search by job role, technology stack, or interview type
    if (typeof search === "string" && search.trim()) {
      const searchText = search.trim().slice(0, 100);
      const searchRegex = new RegExp(
        escapeRegex(searchText),
        "i"
      );

      filter.$or = [
        { jobRole: searchRegex },
        { techStack: searchRegex },
        { interviewType: searchRegex },
      ];
    }

    // Filter by interview type
    if (typeof interviewType === "string" && interviewType.trim()) {
      filter.interviewType = interviewType.trim();
    }

    // Filter by difficulty
    if (typeof difficulty === "string" && difficulty.trim()) {
      filter.difficulty = difficulty.trim();
    }

    // Filter by experience
    if (typeof experience === "string" && experience.trim()) {
      filter.experience = experience.trim();
    }

    // Filter by evaluation status
    if (evaluated === "true" || evaluated === "false") {
      filter.evaluated = evaluated === "true";
    }

    // Filter by completion status
    if (completed === "true" || completed === "false") {
      filter.completed = completed === "true";
    }

    const interviews = await Interview.find(filter).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      message: "Interview history retrieved successfully.",
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    console.error("Interview History Error:", error);

    return res.status(500).json({
      message: "Failed to retrieve interview history.",
      error: error.message,
    });
  }
});

// ========================================
// 6. GET SINGLE INTERVIEW
// ========================================

router.get("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid interview ID.",
      });
    }

    const interview = await Interview.findOne({
      _id: id,
      user: req.userId,
    });

    if (!interview) {
      return res.status(404).json({
        message: "Interview not found.",
      });
    }

    return res.status(200).json({
      message: "Interview retrieved successfully.",
      interview,
    });
  } catch (error) {
    console.error("Get Interview Error:", error);

    return res.status(500).json({
      message: "Failed to retrieve interview.",
      error: error.message,
    });
  }
});

// ========================================
// 7. MARK INTERVIEW AS COMPLETED
// ========================================

router.patch("/:id/complete", protect, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid interview ID.",
      });
    }

    const interview = await Interview.findOne({
      _id: id,
      user: req.userId,
    });

    if (!interview) {
      return res.status(404).json({
        message: "Interview not found.",
      });
    }

    if (interview.evaluated) {
      return res.status(400).json({
        message: "Interview has already been evaluated.",
      });
    }

    interview.completed = true;

    await interview.save();

    return res.status(200).json({
      message: "Interview completed successfully!",
      interview,
    });
  } catch (error) {
    console.error("Complete Interview Error:", error);

    return res.status(500).json({
      message: "Failed to complete interview.",
      error: error.message,
    });
  }
});

// ========================================
// 8. DELETE INDIVIDUAL INTERVIEW
// ========================================

router.delete("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid interview ID.",
      });
    }

    // Delete only if the interview belongs to this user
    const deletedInterview = await Interview.findOneAndDelete({
      _id: id,
      user: req.userId,
    });

    if (!deletedInterview) {
      return res.status(404).json({
        message: "Interview not found or you are not authorized to delete it.",
      });
    }

    return res.status(200).json({
      message: "Interview deleted successfully!",
      deletedInterviewId: deletedInterview._id,
    });
  } catch (error) {
    console.error("Delete Interview Error:", error);

    return res.status(500).json({
      message: "Failed to delete interview.",
      error: error.message,
    });
  }
});

module.exports = router;
