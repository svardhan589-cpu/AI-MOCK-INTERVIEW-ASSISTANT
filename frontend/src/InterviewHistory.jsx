
import { useEffect, useMemo, useState } from "react";

import {
  ArrowLeft,
  Search,
  History,
  Trash2,
  ChevronDown,
  ChevronUp,
  Brain,
  ClipboardList,
  Calendar,
  Filter,
  AlertCircle,
  RefreshCw,
  Award,
  Eye,
  X,
  CheckCircle,
  Target,
  Lightbulb,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import API from "./services/api";
import "./App.css";

function InterviewHistory() {
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [interviewType, setInterviewType] = useState("All");
  const [evaluationStatus, setEvaluationStatus] = useState("All");

  const [expandedId, setExpandedId] = useState(null);
  const [selectedEvaluation, setSelectedEvaluation] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Safely convert techStack into readable text.
  const getTechStack = (interview) => {
    const techStack =
      interview.techStack ??
      interview.skills ??
      interview.technologies ??
      [];

    if (Array.isArray(techStack)) {
      return techStack.join(", ");
    }

    return String(techStack || "Not specified");
  };

  // Fetch interview history from backend.
  const fetchInterviews = async () => {
    try {
      setLoading(true);
      setError("");

      // Correct backend endpoint.
      const response = await API.get("/interviews/history");

      const data = response.data?.interviews;

      setInterviews(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Interview history error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load interview history. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, []);

  // Determine whether an interview has been evaluated.
  const isEvaluated = (interview) => {
    return interview.evaluated === true;
  };

  // Read the evaluation score from the current MongoDB schema.
  const getEvaluationScore = (interview) => {
    const score = interview.totalScore;

    return score !== undefined &&
      score !== null &&
      Number.isFinite(Number(score))
      ? Number(score)
      : null;
  };

  // Format dates.
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Search and filter interviews.
  const filteredInterviews = useMemo(() => {
    return interviews.filter((interview) => {
      const searchText = search.trim().toLowerCase();

      const role = String(
        interview.jobRole || ""
      ).toLowerCase();

      const technology = getTechStack(interview).toLowerCase();

      const matchesSearch =
        role.includes(searchText) ||
        technology.includes(searchText);

      const matchesDifficulty =
        difficulty === "All" ||
        String(interview.difficulty || "").toLowerCase() ===
          difficulty.toLowerCase();

      const matchesType =
        interviewType === "All" ||
        String(interview.interviewType || "").toLowerCase() ===
          interviewType.toLowerCase();

      const evaluated = isEvaluated(interview);

      const matchesEvaluation =
        evaluationStatus === "All" ||
        (evaluationStatus === "Evaluated" && evaluated) ||
        (evaluationStatus === "Not Evaluated" && !evaluated);

      return (
        matchesSearch &&
        matchesDifficulty &&
        matchesType &&
        matchesEvaluation
      );
    });
  }, [
    interviews,
    search,
    difficulty,
    interviewType,
    evaluationStatus,
  ]);

  // Delete interview.
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this interview? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await API.delete(`/interviews/${id}`);

      setInterviews((previous) =>
        previous.filter(
          (interview) => interview._id !== id
        )
      );

      if (expandedId === id) {
        setExpandedId(null);
      }

      if (selectedEvaluation?.id === id) {
        setSelectedEvaluation(null);
      }
    } catch (err) {
      console.error("Delete interview error:", err);

      window.alert(
        err.response?.data?.message ||
          "Failed to delete interview. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Open readable AI evaluation.
  const handleViewEvaluation = (interview) => {
    setSelectedEvaluation(interview);
  };

  // Reset filters.
  const clearFilters = () => {
    setSearch("");
    setDifficulty("All");
    setInterviewType("All");
    setEvaluationStatus("All");
  };

  const evaluatedCount = interviews.filter(isEvaluated).length;

  const completedCount = interviews.filter(
    (interview) => interview.completed === true
  ).length;

  return (
    <div className="dashboard-container history-page">
      <main className="main-content">

        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1>
              <History size={28} />
              Interview History
            </h1>

            <p>
              View, search and manage your previous interviews.
            </p>
          </div>

          <button
            className="secondary-btn"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>
        </div>

        {/* Statistics */}
        <div className="stats-grid history-stats-grid">

          <div className="stat-card">
            <History size={24} />
            <h2>{interviews.length}</h2>
            <p>Total Interviews</p>
          </div>

          <div className="stat-card">
            <Award size={24} />
            <h2>{evaluatedCount}</h2>
            <p>Evaluated Interviews</p>
          </div>

          <div className="stat-card">
            <CheckCircle size={24} />
            <h2>{completedCount}</h2>
            <p>Completed Interviews</p>
          </div>

        </div>

        {/* Search and Filters */}
        <div className="history-filters">

          <div className="history-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search job role or technology..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-row">

            <div className="history-filter-field">
              <label>
                <Filter size={15} />
                Difficulty
              </label>

              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="All">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div className="history-filter-field">
              <label>Interview Type</label>

              <select
                value={interviewType}
                onChange={(e) => setInterviewType(e.target.value)}
              >
                <option value="All">All Types</option>
                <option value="Technical">Technical</option>
                <option value="HR">HR</option>
              </select>
            </div>

            <div className="history-filter-field">
              <label>Evaluation Status</label>

              <select
                value={evaluationStatus}
                onChange={(e) =>
                  setEvaluationStatus(e.target.value)
                }
              >
                <option value="All">All Status</option>
                <option value="Evaluated">Evaluated</option>
                <option value="Not Evaluated">Not Evaluated</option>
              </select>
            </div>

          </div>

          <div className="history-filter-footer">
            <span>
              Showing {filteredInterviews.length} of {interviews.length} interviews
            </span>

            <button
              className="secondary-btn"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>

        </div>

        {/* Loading */}
        {loading && (
          <div className="history-message">
            <RefreshCw
              className="spin-icon"
              size={28}
            />

            <p>Loading your interview history...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="history-message history-error">
            <AlertCircle size={25} />

            <h2>Unable to Load History</h2>

            <p>{error}</p>

            <button
              className="primary-btn"
              onClick={fetchInterviews}
            >
              <RefreshCw size={17} />
              Try Again
            </button>
          </div>
        )}

        {/* No interviews */}
        {!loading && !error && interviews.length === 0 && (
          <div className="history-message">
            <History size={42} />

            <h2>No Interviews Yet</h2>

            <p>
              Your saved interviews will appear here.
            </p>

            <button
              className="primary-btn"
              onClick={() => navigate("/dashboard")}
            >
              Start an Interview
            </button>
          </div>
        )}

        {/* No search results */}
        {!loading &&
          !error &&
          interviews.length > 0 &&
          filteredInterviews.length === 0 && (
            <div className="history-message">
              <Search size={35} />

              <h2>No Matching Interviews</h2>

              <p>
                Try changing your search or filters.
              </p>

              <button
                className="secondary-btn"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
            </div>
          )}

        {/* Interview Cards */}
        {!loading &&
          !error &&
          filteredInterviews.length > 0 && (
            <div className="history-list">

              {filteredInterviews.map((interview) => {
                const id = interview._id;

                const questions = Array.isArray(interview.questions)
                  ? interview.questions
                  : [];

                const isExpanded = expandedId === id;

                const evaluated = isEvaluated(interview);

                const score = getEvaluationScore(interview);

                return (
                  <div className="history-card" key={id}>

                    {/* Card Header */}
                    <div className="history-card-header">

                      <div className="history-card-info">

                        <h2>
                          {interview.jobRole || "Interview"}
                        </h2>

                        <div className="history-meta">

                          <span>
                            {interview.interviewType || "Interview"}
                          </span>

                          <span>
                            {interview.difficulty || "Not specified"}
                          </span>

                          <span>
                            <Calendar size={14} />
                            {formatDate(interview.createdAt)}
                          </span>

                        </div>

                        <p className="history-technologies">
                          <strong>Technologies:</strong>{" "}
                          {getTechStack(interview)}
                        </p>

                        <p className="history-experience">
                          <strong>Experience:</strong>{" "}
                          {interview.experience || "Not specified"}
                        </p>

                      </div>

                      {/* Card Actions */}
                      <div className="history-card-actions">

                        {evaluated ? (
                          <span className="evaluation-badge">
                            <CheckCircle size={14} />
                            Evaluated
                          </span>
                        ) : (
                          <span className="pending-badge">
                            Pending
                          </span>
                        )}

                        {score !== null && (
                          <span className="score-badge">
                            Score: {score}
                          </span>
                        )}

                        <button
                          className="icon-btn"
                          title="View evaluation"
                          disabled={!evaluated}
                          onClick={() =>
                            handleViewEvaluation(interview)
                          }
                        >
                          <Eye size={18} />
                        </button>

                        <button
                          className="icon-btn delete-btn"
                          title="Delete interview"
                          disabled={deletingId === id}
                          onClick={() => handleDelete(id)}
                        >
                          {deletingId === id ? (
                            <RefreshCw
                              size={18}
                              className="spin-icon"
                            />
                          ) : (
                            <Trash2 size={18} />
                          )}
                        </button>

                      </div>

                    </div>

                    {/* Expand Questions */}
                    <button
                      className="history-expand-btn"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : id)
                      }
                    >
                      <ClipboardList size={17} />

                      {isExpanded
                        ? "Hide Questions and Answers"
                        : `View Questions and Answers (${questions.length})`}

                      {isExpanded ? (
                        <ChevronUp size={18} />
                      ) : (
                        <ChevronDown size={18} />
                      )}
                    </button>

                    {/* Questions and Answers */}
                    {isExpanded && (
                      <div className="history-questions">

                        {questions.length === 0 ? (
                          <p>
                            No questions found for this interview.
                          </p>
                        ) : (
                          questions.map((question, index) => {

                            const questionText =
                              typeof question === "string"
                                ? question
                                : question.question ||
                                  question.text ||
                                  "Question unavailable";

                            const answer =
                              typeof question === "object"
                                ? question.answer ||
                                  question.userAnswer ||
                                  ""
                                : "";

                            return (
                              <div
                                className="history-question"
                                key={question._id || index}
                              >
                                <h4>
                                  Question {question.questionNumber || index + 1}
                                </h4>

                                <p>{questionText}</p>

                                <h4>Your Answer</h4>

                                <p>
                                  {answer || "No answer recorded."}
                                </p>

                                {question.topic && (
                                  <span className="question-topic-label">
                                    Topic: {question.topic}
                                  </span>
                                )}

                                {question.feedback && (
                                  <div className="question-feedback">
                                    <strong>AI Feedback</strong>
                                    <p>{question.feedback}</p>
                                  </div>
                                )}

                                {question.score !== undefined &&
                                  question.score !== null && (
                                    <p className="question-score">
                                      Score: {question.score}
                                    </p>
                                  )}
                              </div>
                            );
                          })
                        )}

                      </div>
                    )}

                  </div>
                );
              })}

            </div>
          )}

        {/* Evaluation Modal */}
        {selectedEvaluation && (
          <div
            className="evaluation-modal-overlay"
            onClick={() => setSelectedEvaluation(null)}
          >
            <div
              className="evaluation-modal"
              onClick={(e) => e.stopPropagation()}
            >

              <div className="evaluation-modal-header">
                <div>
                  <Brain size={23} />
                  <h2>AI Evaluation Results</h2>
                </div>

                <button
                  className="icon-btn"
                  onClick={() => setSelectedEvaluation(null)}
                  title="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <h3>
                {selectedEvaluation.jobRole || "Interview"}
              </h3>

              {/* Total Score */}
              <div className="evaluation-score-section">
                <Award size={28} />

                <div>
                  <span>Total Score</span>

                  <h2>
                    {selectedEvaluation.totalScore ?? "N/A"}
                  </h2>
                </div>
              </div>

              {/* Overall Feedback */}
              <div className="evaluation-section">
                <h4>
                  <Brain size={18} />
                  Overall Feedback
                </h4>

                <p>
                  {selectedEvaluation.overallFeedback ||
                    "No overall feedback available."}
                </p>
              </div>

              {/* Strengths */}
              <div className="evaluation-section">
                <h4>
                  <CheckCircle size={18} />
                  Strengths
                </h4>

                {Array.isArray(selectedEvaluation.strengths) &&
                selectedEvaluation.strengths.length > 0 ? (
                  <ul>
                    {selectedEvaluation.strengths.map(
                      (strength, index) => (
                        <li key={index}>{strength}</li>
                      )
                    )}
                  </ul>
                ) : (
                  <p>No strengths recorded.</p>
                )}
              </div>

              {/* Improvements */}
              <div className="evaluation-section">
                <h4>
                  <Lightbulb size={18} />
                  Areas to Improve
                </h4>

                {Array.isArray(selectedEvaluation.improvements) &&
                selectedEvaluation.improvements.length > 0 ? (
                  <ul>
                    {selectedEvaluation.improvements.map(
                      (improvement, index) => (
                        <li key={index}>{improvement}</li>
                      )
                    )}
                  </ul>
                ) : (
                  <p>No improvement suggestions recorded.</p>
                )}
              </div>

              {/* Per-question feedback */}
              {Array.isArray(selectedEvaluation.questions) &&
                selectedEvaluation.questions.some(
                  (question) => question.feedback
                ) && (
                  <div className="evaluation-section">
                    <h4>
                      <Target size={18} />
                      Question-wise Feedback
                    </h4>

                    {selectedEvaluation.questions.map(
                      (question, index) => (
                        <div
                          className="evaluation-question-feedback"
                          key={question._id || index}
                        >
                          <strong>
                            Question {question.questionNumber || index + 1}
                          </strong>

                          <p>
                            {question.question || "Question unavailable"}
                          </p>

                          <p>
                            {question.feedback ||
                              "No feedback available."}
                          </p>

                          {question.score !== undefined &&
                            question.score !== null && (
                              <span>
                                Score: {question.score}
                              </span>
                            )}
                        </div>
                      )
                    )}
                  </div>
                )}

              <button
                className="primary-btn"
                onClick={() => setSelectedEvaluation(null)}
              >
                Close Evaluation
              </button>

            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default InterviewHistory;
