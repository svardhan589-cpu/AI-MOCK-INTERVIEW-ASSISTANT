
const Interview = require("../models/Interview");
const Notification = require("../models/Notification");

const awardAutomaticAchievements = async (interview) => {
  try {
    const evaluatedCount = await Interview.countDocuments({
      user: interview.user,
      evaluated: true,
    });

    const achievements = [];

    if (evaluatedCount === 1) {
      achievements.push({
        key: "first-interview",
        title: "First Interview Completed!",
        message:
          "Congratulations! You completed and evaluated your first AI mock interview.",
      });
    }

    if (evaluatedCount === 5) {
      achievements.push({
        key: "five-interviews",
        title: "Getting Consistent!",
        message:
          "Amazing! You have completed 5 evaluated interviews. Keep improving!",
      });
    }

    if (evaluatedCount === 10) {
      achievements.push({
        key: "ten-interviews",
        title: "Interview Champion!",
        message:
          "Fantastic! You have completed 10 evaluated interviews.",
      });
    }

    if (interview.totalScore >= 90) {
      achievements.push({
        key: `excellent-score-${interview._id}`,
        title: "Excellent Performance!",
        message:
          `You scored ${interview.totalScore}/100. Outstanding work!`,
      });
    }

    if (interview.totalScore === 100) {
      achievements.push({
        key: `perfect-score-${interview._id}`,
        title: "Perfect Score!",
        message:
          "Incredible! You achieved a perfect score of 100/100.",
      });
    }

    for (const achievement of achievements) {
      try {
        await Notification.create({
          user: interview.user,
          title: achievement.title,
          message: achievement.message,
          type: "achievement",
          dedupeKey: achievement.key,
          metadata: {
            interviewId: interview._id,
            score: interview.totalScore,
          },
        });
      } catch (error) {
        // Ignore duplicate achievement attempts.
        if (error.code !== 11000) {
          throw error;
        }
      }
    }

    return achievements;
  } catch (error) {
    // Notification failures must not undo interview evaluation.
    console.error("Achievement Service Error:", error);
    return [];
  }
};

module.exports = { awardAutomaticAchievements };
