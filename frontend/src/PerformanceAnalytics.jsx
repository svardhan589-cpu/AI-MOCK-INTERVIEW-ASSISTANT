
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Brain,
  Sparkles,
  Mic,
  LogOut,
  TrendingUp,
  Award,
  ClipboardList,
  Target,
  ArrowLeft,
  RefreshCw,
  BarChart3,
} from "lucide-react";

import API from "./services/api";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";

// Get the evaluation object safely
const getEvaluation = (interview) => {
  return interview.evaluation || interview;
};

// Get question evaluation data
const getEvaluationItems = (interview) => {
  const evaluation = getEvaluation(interview);

  return (
    evaluation.questions ||
    evaluation.evaluations ||
    interview.evaluations ||
    []
  );
};

// Check whether a score is a valid number
const isValidScore = (score) => {
  return (
    typeof score === "number" &&
    Number.isFinite(score)
  );
};

// Check whether an interview has actually been evaluated
const isInterviewEvaluated = (interview) => {
  const evaluation = getEvaluation(interview);
  const evaluationItems = getEvaluationItems(interview);

  const scoredQuestions = evaluationItems.filter(
    (question) => isValidScore(question.score)
  );

  const totalScore =
    interview.totalScore ??
    evaluation.totalScore;

  const hasFeedback =
    Boolean(evaluation.overallFeedback) ||
    Boolean(evaluation.feedback) ||
    Boolean(interview.overallFeedback);

  // An explicit evaluated flag is reliable
  if (
    interview.evaluated === true ||
    evaluation.evaluated === true
  ) {
    return true;
  }

  // Scored questions prove that evaluation happened,
  // even if the actual score is zero.
  if (scoredQuestions.length > 0) {
    return true;
  }

  // Feedback is another sign that evaluation completed.
  if (hasFeedback) {
    return true;
  }

  // A positive score can be used when no other
  // evaluation details are available.
  if (isValidScore(totalScore) && totalScore > 0) {
    return true;
  }

  // A default totalScore: 0 alone does NOT mean evaluated.
  return false;
};

// Get the final interview score
const getInterviewScore = (interview) => {
  const evaluation = getEvaluation(interview);
  const evaluationItems = getEvaluationItems(interview);

  const scoredQuestions = evaluationItems.filter(
    (question) => isValidScore(question.score)
  );

  const calculatedScore = scoredQuestions.reduce(
    (sum, question) => sum + question.score,
    0
  );

  if (isValidScore(interview.totalScore)) {
    return interview.totalScore;
  }

  if (isValidScore(evaluation.totalScore)) {
    return evaluation.totalScore;
  }

  return calculatedScore;
};

function PerformanceAnalytics() {
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await API.get("/interviews/history");

        setInterviews(response.data.interviews || []);
      } catch (err) {
        console.error("Analytics loading error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load performance analytics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");

    sessionStorage.removeItem("interviewConfig");
    sessionStorage.removeItem("generatedQuestions");
    sessionStorage.removeItem("interviewAnswers");
    sessionStorage.removeItem("interviewId");

    navigate("/", { replace: true });
  };

  // Only include interviews that have actual evaluation data
  const evaluatedInterviews = interviews
    .filter(isInterviewEvaluated)
    .map((item) => ({
      ...item,
      analyticsScore: getInterviewScore(item),
    }))
    .sort(
      (a, b) =>
        new Date(a.createdAt) - new Date(b.createdAt)
    );

  // Total saved interviews, including unfinished ones
  const totalInterviews = interviews.length;

  // Average score from evaluated interviews only
  const averageScore = evaluatedInterviews.length
    ? evaluatedInterviews.reduce(
        (sum, item) => sum + item.analyticsScore,
        0
      ) / evaluatedInterviews.length
    : 0;

  // Highest evaluated score
  const bestScore = evaluatedInterviews.length
    ? Math.max(
        ...evaluatedInterviews.map(
          (item) => item.analyticsScore
        )
      )
    : 0;

  // First and latest evaluated attempts
  const firstScore =
    evaluatedInterviews.length >= 2
      ? evaluatedInterviews[0].analyticsScore
      : null;

  const latestScore =
    evaluatedInterviews.length >= 2
      ? evaluatedInterviews[
          evaluatedInterviews.length - 1
        ].analyticsScore
      : null;

  // Improvement is only meaningful with at least two evaluations
  const improvement =
    firstScore !== null && latestScore !== null
      ? latestScore - firstScore
      : null;

  // Score trend chart
  const scoreTrend = evaluatedInterviews.map(
    (item, index) => ({
      name: `Attempt ${index + 1}`,
      score: item.analyticsScore,
      jobRole: item.jobRole || "Mock Interview",
    })
  );

  // Interview type statistics
  const typeStats = ["Technical", "HR"].map((type) => {
    const matching = evaluatedInterviews.filter(
      (item) =>
        (item.interviewType || "").toLowerCase() ===
        type.toLowerCase()
    );

    const average = matching.length
      ? matching.reduce(
          (sum, item) => sum + item.analyticsScore,
          0
        ) / matching.length
      : 0;

    return {
      type,
      average: Number(average.toFixed(1)),
      attempts: matching.length,
    };
  });

  // Topic performance
  const topicScores = {};

  evaluatedInterviews.forEach((interview) => {
    const evaluationItems = getEvaluationItems(interview);

    evaluationItems.forEach((item) => {
      if (!isValidScore(item.score)) {
        return;
      }

      const topic = item.topic || "General";

      if (!topicScores[topic]) {
        topicScores[topic] = {
          topic,
          total: 0,
          count: 0,
        };
      }

      topicScores[topic].total += item.score;
      topicScores[topic].count += 1;
    });
  });

  const topicData = Object.values(topicScores)
    .map((item) => ({
      topic: item.topic,
      average: Number(
        (item.total / item.count).toFixed(1)
      ),
    }))
    .sort((a, b) => b.average - a.average);

  const strongestTopic = topicData[0];

  const weakestTopic =
    topicData.length > 1
      ? topicData[topicData.length - 1]
      : null;

  const panelStyle = {
    background: "#131a2b",
    border: "1px solid #35415b",
    borderRadius: "14px",
    padding: "22px",
    color: "#f8fafc",
  };

  if (loading) {
    return (
      <div className="loading-screen">
        Loading your performance analytics...
      </div>
    );
  }

  return (
    <div className="dashboard">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="auth-brand">
          <div className="brand-icon">
            <Brain size={25} />
          </div>

          <span>InterviewAI</span>
        </div>

        <div className="sidebar-menu">

          <Link to="/dashboard" className="menu-item">
            <Sparkles size={19} />
            Dashboard
          </Link>

          <Link
            to="/interview-setup"
            className="menu-item"
          >
            <Mic size={19} />
            Mock Interviews
          </Link>

          <Link
            to="/analytics"
            className="menu-item active"
          >
            <TrendingUp size={19} />
            Analytics
          </Link>

        </div>

        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          Logout
        </button>

      </aside>

      {/* MAIN CONTENT */}

      <main className="dashboard-content">

        <div className="topbar">

          <div>
            <h2>Performance Analytics</h2>
            <p>Understand your interview progress.</p>
          </div>

          <div className="user-avatar">
            <BarChart3 size={21} />
          </div>

        </div>

        <button
          className="back-btn"
          onClick={() => navigate("/dashboard")}
          style={{ marginBottom: "22px" }}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {!error && (
          <>

            {/* OVERVIEW */}

            <div className="section-heading">
              <h2>Your Performance Overview</h2>

              <p>
                Your statistics are calculated from saved interviews.
              </p>
            </div>

            <div className="stats-grid">

              <div className="stat-card">
                <span>Total Interviews</span>

                <h2>{totalInterviews}</h2>

                <p>All saved practice sessions</p>
              </div>

              <div className="stat-card">
                <span>Average Score</span>

                <h2>
                  {evaluatedInterviews.length
                    ? `${Math.round(averageScore)}%`
                    : "--"}
                </h2>

                <p>
                  Across {evaluatedInterviews.length} evaluated
                  interview
                  {evaluatedInterviews.length === 1 ? "" : "s"}
                </p>
              </div>

              <div className="stat-card">
                <span>Best Score</span>

                <h2>
                  {evaluatedInterviews.length
                    ? `${bestScore}%`
                    : "--"}
                </h2>

                <p>Your highest interview score</p>
              </div>

              <div className="stat-card">
                <span>Score Improvement</span>

                <h2>
                  {improvement === null
                    ? "--"
                    : `${improvement > 0 ? "+" : ""}${improvement}%`}
                </h2>

                <p>
                  {improvement === null
                    ? "Complete at least two evaluated interviews"
                    : "First vs latest evaluated attempt"}
                </p>
              </div>

            </div>

            {/* EMPTY STATE */}

            {evaluatedInterviews.length === 0 && (

              <section
                className="profile-card"
                style={{ marginTop: "22px" }}
              >
                <Target size={35} />

                <h2>No evaluated interviews yet</h2>

                <p>
                  Complete and evaluate a mock interview to
                  start tracking your performance.
                </p>

                <button
                  className="primary-btn"
                  onClick={() => navigate("/interview-setup")}
                >
                  <Mic size={18} />
                  Start Mock Interview
                </button>

              </section>

            )}

            {evaluatedInterviews.length > 0 && (
              <>

                {/* SCORE TREND */}

                <section
                  style={{
                    ...panelStyle,
                    marginTop: "22px",
                  }}
                >

                  <h2>
                    <TrendingUp
                      size={22}
                      style={{ verticalAlign: "middle" }}
                    />{" "}
                    Interview Score Trends
                  </h2>

                  <p style={{ color: "#94a3b8" }}>
                    Track your scores across evaluated interviews.
                  </p>

                  <div
                    style={{
                      width: "100%",
                      height: "320px",
                    }}
                  >

                    <ResponsiveContainer>
                      <LineChart data={scoreTrend}>

                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#35415b"
                        />

                        <XAxis
                          dataKey="name"
                          stroke="#94a3b8"
                        />

                        <YAxis
                          domain={[0, 100]}
                          stroke="#94a3b8"
                        />

                        <Tooltip
                          contentStyle={{
                            background: "#131a2b",
                            border: "1px solid #35415b",
                            borderRadius: "10px",
                            color: "#ffffff",
                          }}
                        />

                        <Line
                          type="monotone"
                          dataKey="score"
                          name="Score"
                          stroke="#a78bfa"
                          strokeWidth={3}
                          dot={{ r: 5 }}
                          activeDot={{ r: 8 }}
                        />

                      </LineChart>
                    </ResponsiveContainer>

                  </div>

                </section>

                {/* INTERVIEW TYPE PERFORMANCE */}

                <section
                  style={{
                    ...panelStyle,
                    marginTop: "22px",
                  }}
                >

                  <h2>
                    <ClipboardList
                      size={22}
                      style={{ verticalAlign: "middle" }}
                    />{" "}
                    Interview Type Performance
                  </h2>

                  <div
                    style={{
                      width: "100%",
                      height: "280px",
                    }}
                  >

                    <ResponsiveContainer>
                      <BarChart data={typeStats}>

                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#35415b"
                        />

                        <XAxis
                          dataKey="type"
                          stroke="#94a3b8"
                        />

                        <YAxis
                          domain={[0, 100]}
                          stroke="#94a3b8"
                        />

                        <Tooltip
                          contentStyle={{
                            background: "#131a2b",
                            border: "1px solid #35415b",
                            borderRadius: "10px",
                            color: "#ffffff",
                          }}
                        />

                        <Bar
                          dataKey="average"
                          name="Average Score"
                          fill="#8b5cf6"
                          radius={[7, 7, 0, 0]}
                        />

                      </BarChart>
                    </ResponsiveContainer>

                  </div>

                  {typeStats.map((item) => (
                    <p key={item.type}>
                      <strong>{item.type}:</strong>{" "}
                      {item.attempts
                        ? `${item.average}% average (${item.attempts} attempts)`
                        : "No evaluated interviews yet"}
                    </p>
                  ))}

                </section>

                {/* TOPIC PERFORMANCE */}

                <section
                  style={{
                    ...panelStyle,
                    marginTop: "22px",
                  }}
                >

                  <h2>
                    <Award
                      size={22}
                      style={{ verticalAlign: "middle" }}
                    />{" "}
                    Topic Performance
                  </h2>

                  {topicData.length > 0 ? (
                    <>

                      {strongestTopic && (
                        <p>
                          <strong style={{ color: "#86efac" }}>
                            Strongest Topic:
                          </strong>{" "}
                          {strongestTopic.topic} (
                          {strongestTopic.average}/10)
                        </p>
                      )}

                      {weakestTopic && (
                        <p>
                          <strong style={{ color: "#fbbf24" }}>
                            Needs Improvement:
                          </strong>{" "}
                          {weakestTopic.topic} (
                          {weakestTopic.average}/10)
                        </p>
                      )}

                      {topicData.map((item) => (
                        <div
                          key={item.topic}
                          style={{ marginTop: "18px" }}
                        >

                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              marginBottom: "8px",
                            }}
                          >
                            <strong>{item.topic}</strong>

                            <span>{item.average}/10</span>
                          </div>

                          <div
                            style={{
                              height: "9px",
                              background: "#273449",
                              borderRadius: "20px",
                              overflow: "hidden",
                            }}
                          >

                            <div
                              style={{
                                width: `${Math.min(
                                  item.average * 10,
                                  100
                                )}%`,
                                height: "100%",
                                background: "#8b5cf6",
                                borderRadius: "20px",
                              }}
                            />

                          </div>

                        </div>
                      ))}

                    </>
                  ) : (
                    <p style={{ color: "#94a3b8" }}>
                      Topic-wise evaluation data is not available yet.
                    </p>
                  )}

                </section>

              </>
            )}

            {/* ACTION */}

            <button
              className="primary-btn"
              style={{ marginTop: "22px" }}
              onClick={() => navigate("/interview-setup")}
            >
              <RefreshCw size={18} />
              Practice Another Interview
            </button>

          </>
        )}

      </main>

    </div>
  );
}

export default PerformanceAnalytics;
