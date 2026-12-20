
import { useState, useEffect, useRef } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
  useLocation,
  useParams,
} from "react-router-dom";

import {
  Brain,
  Mail,
  Lock,
  User,
  ArrowRight,
  LogOut,
  Mic,
  Sparkles,
  RefreshCw,
  ClipboardList,
  History,
  ChevronDown,
  ChevronUp,
  Award,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  TrendingUp,
  MessageSquare,
} from "lucide-react";

import API from "./services/api";
import PerformanceAnalytics from "./PerformanceAnalytics";
import InterviewHistory from "./InterviewHistory";
import UserProfile from "./UserProfile";
import UserFeedback from "./UserFeedback";
import AdminDashboard from "./AdminDashboard";

// Password reset components
import ForgotPassword from "./ForgotPassword";
import ResetPassword from "./ResetPassword";

// Notification components
import NotificationBell from "./components/NotificationBell";
import Notifications from "./Notifications";

import "./App.css";

// ========================================
// LOGIN PAGE
// ========================================

function Login({ onAuthenticated }) {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/auth/login", {
        email,
        password,
      });

      if (!response.data.token) {
        throw new Error("Login successful but token was not received.");
      }

      localStorage.setItem("token", response.data.token);

      const profileResponse = await API.get("/auth/profile");
      const authenticatedUser = profileResponse.data.user;

      if (!authenticatedUser) {
        throw new Error("Unable to verify your account.");
      }

      onAuthenticated(authenticatedUser);

      if (authenticatedUser.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      localStorage.removeItem("token");

      setError(
        err.response?.data?.message ||
          err.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="brand-icon">
          <Brain size={26} />
        </div>
        <span>InterviewAI</span>
      </div>

      <div className="auth-card">
        <div className="auth-icon">
          <Sparkles size={25} />
        </div>

        <h1>Welcome back</h1>

        <p className="subtitle">
          Continue your journey towards interview success.
        </p>

        <form onSubmit={handleLogin}>
          <label>Email address</label>

          <div className="input-box">
            <Mail size={19} />
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label>Password</label>

          <div className="input-box">
            <Lock size={19} />
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: "10px",
              marginBottom: "15px",
            }}
          >
            <Link
              to="/forgot-password"
              style={{
                color: "#a78bfa",
                fontSize: "14px",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Forgot Password?
            </Link>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button className="primary-btn" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p className="switch-text">
          Don't have an account? <Link to="/register">Create account</Link>
        </p>
      </div>

      <p className="footer-text">
        Practice smarter. Interview better. Succeed with confidence.
      </p>
    </div>
  );
}

// ========================================
// REGISTER PAGE
// ========================================

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await API.post("/auth/register", {
        name,
        email,
        password,
      });

      navigate("/", {
        state: {
          message: "Account created successfully! Please log in.",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="brand-icon">
          <Brain size={26} />
        </div>
        <span>InterviewAI</span>
      </div>

      <div className="auth-card">
        <div className="auth-icon">
          <User size={25} />
        </div>

        <h1>Create account</h1>

        <p className="subtitle">
          Start preparing for your next big opportunity.
        </p>

        <form onSubmit={handleRegister}>
          <label>Full name</label>

          <div className="input-box">
            <User size={19} />
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <label>Email address</label>

          <div className="input-box">
            <Mail size={19} />
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label>Password</label>

          <div className="input-box">
            <Lock size={19} />
            <input
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button className="primary-btn" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p className="switch-text">
          Already have an account? <Link to="/">Sign in</Link>
        </p>
      </div>

      <p className="footer-text">
        Your interview preparation starts here.
      </p>
    </div>
  );
}

// ========================================
// PROTECTED DASHBOARD
// ========================================

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [questions, setQuestions] = useState(() => {
    try {
      return JSON.parse(
        sessionStorage.getItem("generatedQuestions") || "[]"
      );
    } catch {
      return [];
    }
  });

  const [interviewConfig, setInterviewConfig] = useState(() => {
    try {
      return JSON.parse(
        sessionStorage.getItem("interviewConfig") || "null"
      );
    } catch {
      return null;
    }
  });

  const [interviews, setInterviews] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [expandedInterviewId, setExpandedInterviewId] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error("No authentication token found");
        }

        const response = await API.get("/auth/profile");

        setUser(response.data.user);
      } catch (error) {
        console.error("Profile loading error:", error);

        localStorage.removeItem("token");

        navigate("/", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  useEffect(() => {
    const fetchInterviewHistory = async () => {
      try {
        const response = await API.get("/interviews/history");

        setInterviews(response.data.interviews || []);
        setHistoryError("");
      } catch (error) {
        console.error("Interview history error:", error);

        setHistoryError(
          error.response?.data?.message ||
            "Unable to load interview history."
        );
      } finally {
        setHistoryLoading(false);
      }
    };

    fetchInterviewHistory();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");

    sessionStorage.removeItem("interviewConfig");
    sessionStorage.removeItem("generatedQuestions");
    sessionStorage.removeItem("interviewAnswers");
    sessionStorage.removeItem("interviewId");

    navigate("/", { replace: true });
  };

  const handleStartInterview = () => {
    navigate("/interview-setup");
  };

  if (loading) {
    return <div className="loading-screen">Loading your dashboard...</div>;
  }

  if (!user) return null;

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="auth-brand">
          <div className="brand-icon">
            <Brain size={25} />
          </div>
          <span>InterviewAI</span>
        </div>

        <div className="sidebar-menu">
          <Link
            to="/dashboard"
            className="menu-item active"
            style={{ textDecoration: "none" }}
          >
            <Sparkles size={19} />
            Dashboard
          </Link>

          <Link
            to="/interview-setup"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <Mic size={19} />
            Mock Interviews
          </Link>

          <Link
            to="/analytics"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <TrendingUp size={19} />
            Analytics
          </Link>

          <Link
            to="/history"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <History size={19} />
            Interview History
          </Link>

          <Link
            to="/notifications"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <Sparkles size={19} />
            Notifications
          </Link>

          <Link
            to="/profile"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <User size={19} />
            My Profile
          </Link>

          {/* NEW: USER FEEDBACK */}
          <Link
            to="/feedback"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <MessageSquare size={19} />
            Feedback
          </Link>
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      <main className="dashboard-content">
        <div className="topbar">
          <div>
            <h2>Dashboard</h2>
            <p>Your personal interview preparation space</p>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <NotificationBell />

            <div className="user-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>

        <section className="welcome-card">
          <div>
            <span className="welcome-tag">
              <Sparkles size={15} />
              YOUR AI INTERVIEW PARTNER
            </span>

            <h1>Welcome, {user.name}!</h1>

            <p>
              Ready to improve your interview skills? Let's prepare for your
              next opportunity.
            </p>

            <button
              className="primary-btn interview-btn"
              onClick={handleStartInterview}
            >
              <Mic size={19} />
              Start Mock Interview
            </button>
          </div>

          <Brain className="welcome-brain" size={115} />
        </section>

        <div className="section-heading">
          <h2>Your Overview</h2>
          <p>Track your interview preparation journey.</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <span>Mock Interviews</span>
            <h2>{interviews.length}</h2>
            <p>Total saved practice sessions</p>
          </div>

          <div className="stat-card">
            <span>Average Score</span>
            <h2>
              {(() => {
                const evaluated = interviews.filter(
                  (item) =>
                    item.evaluated ||
                    typeof item.totalScore === "number" ||
                    typeof item.evaluation?.totalScore === "number"
                );

                if (!evaluated.length) return "--";

                const average =
                  evaluated.reduce(
                    (total, item) =>
                      total +
                      (item.totalScore ?? item.evaluation?.totalScore ?? 0),
                    0
                  ) / evaluated.length;

                return `${Math.round(average)}%`;
              })()}
            </h2>
            <p>Average across evaluated interviews</p>
          </div>

          <div className="stat-card">
            <span>Questions Generated</span>
            <h2>
              {interviews.reduce(
                (total, interview) =>
                  total + (interview.questions?.length || 0),
                0
              )}
            </h2>
            <p>Total questions from saved interviews</p>
          </div>
        </div>

        <section className="profile-card" style={{ marginTop: "25px" }}>
          <div className="section-heading">
            <h2>
              <History size={23} style={{ verticalAlign: "middle" }} />{" "}
              Interview History
            </h2>

            <p>View all your previously generated AI mock interviews.</p>
          </div>

          {historyLoading && <p>Loading your interview history...</p>}

          {!historyLoading && historyError && (
            <div className="error-message">{historyError}</div>
          )}

          {!historyLoading && !historyError && interviews.length === 0 && (
            <div>
              <p>You haven't saved any interviews yet.</p>

              <button
                className="primary-btn"
                onClick={() => navigate("/interview-setup")}
              >
                <Mic size={18} />
                Start Your First Interview
              </button>
            </div>
          )}

          {!historyLoading && !historyError && interviews.length > 0 && (
            <div style={{ display: "grid", gap: "18px" }}>
              {interviews.map((interview) => (
                <div
                  key={interview._id}
                  style={{
                    padding: "20px",
                    border: "1px solid #35415b",
                    borderRadius: "12px",
                    backgroundColor: "#131a2b",
                    color: "#f8fafc",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "12px",
                    }}
                  >
                    <div>
                      <h3
                        style={{
                          margin: "0 0 10px",
                          color: "#ffffff",
                        }}
                      >
                        {interview.jobRole}
                      </h3>

                      <p>
                        <strong>Interview Type:</strong>{" "}
                        {interview.interviewType}
                      </p>

                      <p>
                        <strong>Experience:</strong> {interview.experience}
                      </p>

                      <p>
                        <strong>Difficulty:</strong> {interview.difficulty}
                      </p>

                      <p>
                        <strong>Technologies:</strong>{" "}
                        {interview.techStack || "General skills"}
                      </p>

                      <p>
                        <strong>Questions:</strong>{" "}
                        {interview.questions?.length || 0}
                      </p>

                      <p>
                        <strong>Created:</strong>{" "}
                        {interview.createdAt
                          ? new Date(interview.createdAt).toLocaleString()
                          : "Date unavailable"}
                      </p>
                    </div>

                    {(interview.evaluated ||
                      typeof interview.totalScore === "number" ||
                      interview.evaluation ||
                      interview.evaluations ||
                      interview.questions?.some(
                        (item) => typeof item.score === "number"
                      )) && (
                      <button
                        className="primary-btn"
                        onClick={() =>
                          navigate(`/interview-results/${interview._id}`)
                        }
                      >
                        <Award size={18} />
                        View Results
                      </button>
                    )}

                    <button
                      className="primary-btn"
                      onClick={() =>
                        setExpandedInterviewId(
                          expandedInterviewId === interview._id
                            ? null
                            : interview._id
                        )
                      }
                    >
                      {expandedInterviewId === interview._id
                        ? "Hide Questions"
                        : "View Questions"}

                      {expandedInterviewId === interview._id ? (
                        <ChevronUp size={18} />
                      ) : (
                        <ChevronDown size={18} />
                      )}
                    </button>
                  </div>

                  {expandedInterviewId === interview._id && (
                    <div style={{ marginTop: "20px" }}>
                      <h3>Generated Questions</h3>

                      {interview.questions?.length > 0 ? (
                        interview.questions.map((item, index) => (
                          <div
                            key={item.questionNumber || index}
                            style={{
                              padding: "15px",
                              marginTop: "12px",
                              border: "1px solid #35415b",
                              borderRadius: "10px",
                              backgroundColor: "#0d1423",
                            }}
                          >
                            <strong>
                              Question {item.questionNumber || index + 1}
                            </strong>

                            <p
                              style={{
                                color: "#e2e8f0",
                                lineHeight: "1.6",
                              }}
                            >
                              {item.question}
                            </p>

                            <span style={{ color: "#a78bfa" }}>
                              {item.topic || "General"}
                            </span>

                            <p style={{ color: "#ffffff" }}>
                              <strong>Your Answer:</strong>{" "}
                              {item.answer || "Not answered"}
                            </p>
                          </div>
                        ))
                      ) : (
                        <p>No questions found for this interview.</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {questions.length > 0 && (
          <section className="profile-card" style={{ marginTop: "25px" }}>
            <div className="section-heading">
              <h2>
                <ClipboardList
                  size={23}
                  style={{ verticalAlign: "middle" }}
                />{" "}
                Your Latest Generated Questions
              </h2>

              <p>
                Your latest personalized questions generated using Gemini AI.
              </p>
            </div>

            {interviewConfig && (
              <div style={{ marginBottom: "20px" }}>
                <p>
                  <strong>Job Role:</strong> {interviewConfig.jobRole}
                </p>

                <p>
                  <strong>Interview Type:</strong>{" "}
                  {interviewConfig.interviewType}
                </p>

                <p>
                  <strong>Experience:</strong> {interviewConfig.experience}
                </p>

                <p>
                  <strong>Difficulty:</strong> {interviewConfig.difficulty}
                </p>

                <p>
                  <strong>Skills:</strong>{" "}
                  {interviewConfig.techStack || "General skills"}
                </p>
              </div>
            )}

            <div style={{ display: "grid", gap: "15px" }}>
              {questions.map((item, index) => (
                <div
                  key={item.questionNumber || index}
                  style={{
                    padding: "18px",
                    border: "1px solid #35415b",
                    borderRadius: "12px",
                    backgroundColor: "#131a2b",
                    color: "#f8fafc",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "10px",
                      flexWrap: "wrap",
                      marginBottom: "10px",
                    }}
                  >
                    <strong>
                      Question {item.questionNumber || index + 1}
                    </strong>

                    <span
                      style={{
                        padding: "5px 12px",
                        backgroundColor: "#292449",
                        color: "#c4b5fd",
                        borderRadius: "20px",
                        fontSize: "13px",
                      }}
                    >
                      {item.topic || "General"}
                    </span>
                  </div>

                  <p
                    style={{
                      margin: 0,
                      color: "#e2e8f0",
                      lineHeight: "1.7",
                      fontSize: "15px",
                    }}
                  >
                    {item.question}
                  </p>
                </div>
              ))}
            </div>

            <button
              className="primary-btn"
              style={{ marginTop: "20px" }}
              onClick={() => navigate("/interview-setup")}
            >
              <RefreshCw size={18} />
              Generate New Questions
            </button>

            <button
              className="primary-btn"
              style={{ marginTop: "12px" }}
              onClick={() => navigate("/interview")}
            >
              <Mic size={18} />
              Start This Interview
            </button>
          </section>
        )}

        {!questions.length && interviews.length === 0 && (
          <section className="profile-card" style={{ marginTop: "25px" }}>
            <h2>Start Your First AI Mock Interview</h2>

            <p>
              You haven't generated any interview questions yet. Select your
              preferences and let Gemini AI prepare your questions.
            </p>

            <button
              className="primary-btn"
              style={{ marginTop: "15px" }}
              onClick={handleStartInterview}
            >
              <Sparkles size={18} />
              Generate Interview Questions
            </button>
          </section>
        )}

        <div className="profile-card" style={{ marginTop: "25px" }}>
          <h2>Your Profile</h2>

          <p>
            <strong>Name:</strong> {user.name}
          </p>

          <p>
            <strong>Email:</strong> {user.email}
          </p>

          <p>
            <strong>Account:</strong> Active
          </p>
        </div>
      </main>
    </div>
  );
}

// ========================================
// INTERVIEW SETUP PAGE
// ========================================

function InterviewSetup() {
  const navigate = useNavigate();

  const [interviewType, setInterviewType] = useState("Technical");
  const [experience, setExperience] = useState("Fresher");
  const [difficulty, setDifficulty] = useState("Medium");
  const [jobRole, setJobRole] = useState("");
  const [techStack, setTechStack] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    const config = {
      interviewType,
      experience,
      difficulty,
      jobRole: jobRole.trim(),
      techStack: techStack.trim(),
    };

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in again to continue.");
      }

      sessionStorage.setItem("interviewConfig", JSON.stringify(config));

      const response = await API.post("/interviews/generate", config);

      const generatedQuestions = response.data.questions;
      const interviewId = response.data.interviewId;

      if (
        !Array.isArray(generatedQuestions) ||
        generatedQuestions.length !== 10
      ) {
        throw new Error("Invalid response received from the server.");
      }

      if (!interviewId) {
        throw new Error("Interview ID was not received from the server.");
      }

      sessionStorage.setItem("interviewId", interviewId);

      sessionStorage.setItem(
        "generatedQuestions",
        JSON.stringify(generatedQuestions)
      );

      sessionStorage.removeItem("interviewAnswers");

      navigate("/interview", { replace: true });
    } catch (err) {
      console.error("Interview generation error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to generate questions. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");

    sessionStorage.removeItem("interviewConfig");
    sessionStorage.removeItem("generatedQuestions");
    sessionStorage.removeItem("interviewAnswers");
    sessionStorage.removeItem("interviewId");

    navigate("/", { replace: true });
  };

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="auth-brand">
          <div className="brand-icon">
            <Brain size={25} />
          </div>
          <span>InterviewAI</span>
        </div>

        <div className="sidebar-menu">
          <Link
            to="/dashboard"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <Sparkles size={19} />
            Dashboard
          </Link>

          <Link
            to="/interview-setup"
            className="menu-item active"
            style={{ textDecoration: "none" }}
          >
            <Mic size={19} />
            Mock Interviews
          </Link>

          <Link
            to="/analytics"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <TrendingUp size={19} />
            Analytics
          </Link>

          <Link
            to="/history"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <History size={19} />
            Interview History
          </Link>

          <Link
            to="/profile"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <User size={19} />
            My Profile
          </Link>

          {/* NEW: USER FEEDBACK */}
          <Link
            to="/feedback"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <MessageSquare size={19} />
            Feedback
          </Link>
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      <main className="dashboard-content">
        <div className="topbar">
          <div>
            <h2>Interview Setup</h2>
            <p>Customize your AI mock interview.</p>
          </div>

          <div className="user-avatar">
            <Brain size={21} />
          </div>
        </div>

        <section className="setup-card">
          <div className="setup-heading">
            <Sparkles size={25} />

            <h1>Prepare for Your Interview</h1>

            <p>
              Select your preferences and Gemini AI will generate 10
              personalized interview questions.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="setup-field">
              <label htmlFor="interviewType">Interview Type</label>

              <select
                id="interviewType"
                value={interviewType}
                onChange={(e) => setInterviewType(e.target.value)}
              >
                <option value="Technical">Technical Interview</option>
                <option value="HR">HR Interview</option>
              </select>
            </div>

            <div className="setup-field">
              <label htmlFor="experience">Experience Level</label>

              <select
                id="experience"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
              >
                <option value="Fresher">Fresher</option>
                <option value="0-2 Years">0-2 Years</option>
                <option value="2-5 Years">2-5 Years</option>
                <option value="5+ Years">5+ Years</option>
              </select>
            </div>

            <div className="setup-field">
              <label htmlFor="difficulty">Difficulty Level</label>

              <select
                id="difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div className="setup-field">
              <label htmlFor="jobRole">Job Role</label>

              <input
                id="jobRole"
                type="text"
                placeholder="Example: Backend Developer"
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                required
              />
            </div>

            <div className="setup-field">
              <label htmlFor="techStack">Skills / Technologies</label>

              <input
                id="techStack"
                type="text"
                placeholder="Example: JavaScript, Node.js, MongoDB"
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
              />
            </div>

            {error && (
              <div className="error-message" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="primary-btn setup-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <RefreshCw size={19} className="spin-icon" />
                  Generating Questions...
                </>
              ) : (
                <>
                  <Sparkles size={19} />
                  Generate Interview Questions
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <button
            type="button"
            className="back-btn"
            onClick={() => navigate("/dashboard")}
            disabled={loading}
          >
            Back to Dashboard
          </button>
        </section>
      </main>
    </div>
  );
}

// ========================================
// INTERACTIVE INTERVIEW PAGE
// TEXT + VOICE INTERVIEW
// ========================================

function Interview() {
  const navigate = useNavigate();

  const [questions] = useState(() => {
    try {
      return JSON.parse(
        sessionStorage.getItem("generatedQuestions") || "[]"
      );
    } catch {
      return [];
    }
  });

  const [answers, setAnswers] = useState(() => {
    try {
      return JSON.parse(
        sessionStorage.getItem("interviewAnswers") || "{}"
      );
    } catch {
      return {};
    }
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const [mode, setMode] = useState("text");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceError, setVoiceError] = useState("");

  const recognitionRef = useRef(null);
  const shouldContinueListeningRef = useRef(false);
  const activeRecordingIndexRef = useRef(null);
  const restartTimerRef = useRef(null);
  const celebrationAudioRef = useRef(null);

  const [interimTranscript, setInterimTranscript] = useState("");

  useEffect(() => {
    sessionStorage.setItem("interviewAnswers", JSON.stringify(answers));
  }, [answers]);

  useEffect(() => {
    if (questions.length !== 10) {
      navigate("/interview-setup", { replace: true });
    }
  }, [questions, navigate]);

  const stopVoiceFeatures = () => {
    shouldContinueListeningRef.current = false;
    activeRecordingIndexRef.current = null;

    if (restartTimerRef.current) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }

    const recognition = recognitionRef.current;

    if (recognition) {
      try {
        recognition.stop();
      } catch {
        // Recognition may already have stopped.
      }

      recognitionRef.current = null;
    }

    if (
      typeof window !== "undefined" &&
      window.speechSynthesis
    ) {
      window.speechSynthesis.cancel();
    }

    setInterimTranscript("");
    setIsListening(false);
    setIsSpeaking(false);
  };

  useEffect(() => {
    return () => {
      shouldContinueListeningRef.current = false;
      activeRecordingIndexRef.current = null;

      if (restartTimerRef.current) {
        window.clearTimeout(restartTimerRef.current);
        restartTimerRef.current = null;
      }

      const recognition = recognitionRef.current;

      if (recognition) {
        try {
          recognition.stop();
        } catch {
          // Recognition may already have stopped.
        }

        recognitionRef.current = null;
      }

      if (
        typeof window !== "undefined" &&
        window.speechSynthesis
      ) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (questions.length !== 10) {
    return (
      <div className="loading-screen">Loading interview...</div>
    );
  }

  const currentQuestion = questions[currentIndex];

  const displayedAnswer = [
    answers[currentIndex] || "",
    interimTranscript,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  const handleAnswerChange = (value) => {
    setAnswers((previous) => ({
      ...previous,
      [currentIndex]: value,
    }));

    setInterimTranscript("");
    setError("");
  };

  const handleReadQuestion = () => {
    setVoiceError("");

    if (!("speechSynthesis" in window)) {
      setVoiceError(
        "Text-to-speech is not supported by your browser."
      );
      return;
    }

    if (isListening || recognitionRef.current) {
      setVoiceError(
        "Please stop microphone recording before playing the question."
      );
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(
      currentQuestion.question
    );

    utterance.lang = "en-IN";
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setVoiceError(
        "Unable to play the question. Please try again."
      );
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleStartRecording = () => {
    setVoiceError("");
    setError("");

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError(
        "Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge, or type your answer."
      );
      return;
    }

    if (recognitionRef.current) {
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    const recognition = new SpeechRecognition();
    const recordingIndex = currentIndex;

    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    shouldContinueListeningRef.current = true;
    activeRecordingIndexRef.current = recordingIndex;
    setInterimTranscript("");

    const processedResultIndexes = new Set();

    recognition.onstart = () => {
      if (recognitionRef.current !== recognition) return;

      processedResultIndexes.clear();

      setIsListening(true);
      setVoiceError("");
    };

    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition) {
        return;
      }

      let newFinalTranscript = "";
      let currentInterimTranscript = "";

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0]?.transcript?.trim() || "";

        if (!transcript) continue;

        if (result.isFinal) {
          if (!processedResultIndexes.has(i)) {
            processedResultIndexes.add(i);
            newFinalTranscript += `${transcript} `;
          }
        } else {
          currentInterimTranscript += `${transcript} `;
        }
      }

      setInterimTranscript(currentInterimTranscript.trim());

      const cleanFinalTranscript = newFinalTranscript.trim();

      if (cleanFinalTranscript) {
        setAnswers((previous) => {
          const existingAnswer = previous[recordingIndex] || "";

          const updatedAnswer = existingAnswer.trim()
            ? `${existingAnswer.trim()} ${cleanFinalTranscript}`
            : cleanFinalTranscript;

          return {
            ...previous,
            [recordingIndex]: updatedAnswer,
          };
        });

        setError("");
      }
    };

    recognition.onerror = (event) => {
      if (recognitionRef.current !== recognition) {
        return;
      }

      if (event.error === "not-allowed") {
        shouldContinueListeningRef.current = false;
        setVoiceError(
          "Microphone permission was denied. Please allow microphone access in your browser settings."
        );
      } else if (event.error === "no-speech") {
        // Allow automatic restart after a pause.
      } else if (event.error === "network") {
        shouldContinueListeningRef.current = false;
        setVoiceError(
          "Speech recognition encountered a network problem. Please check your internet connection and try again."
        );
      } else if (event.error === "audio-capture") {
        shouldContinueListeningRef.current = false;
        setVoiceError(
          "No microphone was detected. Please connect or enable your microphone."
        );
      } else if (event.error === "aborted") {
        // Usually caused by intentionally stopping recognition.
      } else {
        shouldContinueListeningRef.current = false;
        setVoiceError(
          "Something went wrong with speech recognition. Please try again."
        );
      }
    };

    recognition.onend = () => {
      if (recognitionRef.current !== recognition) {
        return;
      }

      const shouldRestart =
        shouldContinueListeningRef.current &&
        activeRecordingIndexRef.current === recordingIndex;

      if (shouldRestart) {
        setIsListening(true);

        if (restartTimerRef.current) {
          window.clearTimeout(restartTimerRef.current);
        }

        restartTimerRef.current = window.setTimeout(() => {
          restartTimerRef.current = null;

          if (
            recognitionRef.current !== recognition ||
            !shouldContinueListeningRef.current ||
            activeRecordingIndexRef.current !== recordingIndex
          ) {
            return;
          }

          try {
            recognition.start();
          } catch (err) {
            console.error("Speech recognition restart error:", err);
            shouldContinueListeningRef.current = false;
            recognitionRef.current = null;
            activeRecordingIndexRef.current = null;
            setIsListening(false);
            setVoiceError(
              "The microphone stopped unexpectedly. Please press Start Speaking to continue."
            );
          }
        }, 300);

        return;
      }

      recognitionRef.current = null;
      activeRecordingIndexRef.current = null;
      setIsListening(false);
      setInterimTranscript("");
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (err) {
      console.error("Microphone error:", err);

      shouldContinueListeningRef.current = false;
      recognitionRef.current = null;
      activeRecordingIndexRef.current = null;
      setIsListening(false);

      setVoiceError(
        "Unable to start microphone recording. Please try again."
      );
    }
  };

  const handleStopRecording = () => {
    shouldContinueListeningRef.current = false;

    if (restartTimerRef.current) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }

    const recognition = recognitionRef.current;

    if (!recognition) {
      setIsListening(false);
      setInterimTranscript("");
      return;
    }

    try {
      recognition.stop();
    } catch (err) {
      console.error("Recording stop error:", err);
      recognitionRef.current = null;
      activeRecordingIndexRef.current = null;
      setIsListening(false);
      setInterimTranscript("");
    }
  };

  const handleModeChange = (selectedMode) => {
    stopVoiceFeatures();
    setVoiceError("");
    setMode(selectedMode);
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      stopVoiceFeatures();

      setCurrentIndex((previous) => previous - 1);
      setError("");
      setVoiceError("");
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      stopVoiceFeatures();

      setCurrentIndex((previous) => previous + 1);
      setError("");
      setVoiceError("");
    }
  };

  const getInterviewId = async () => {
    let interviewId = sessionStorage.getItem("interviewId");

    if (interviewId) {
      return interviewId;
    }

    const response = await API.get("/interviews/history");

    const interviews = response.data.interviews || [];

    const matchingInterview = interviews.find((interview) => {
      if (
        !interview.questions ||
        interview.questions.length !== questions.length
      ) {
        return false;
      }

      return questions.every((question, index) => {
        const savedQuestion = interview.questions.find(
          (item) =>
            item.questionNumber ===
            (question.questionNumber || index + 1)
        );

        return (
          savedQuestion &&
          savedQuestion.question === question.question
        );
      });
    });

    if (!matchingInterview) {
      throw new Error(
        "Could not find the matching interview in your database. Please generate a new interview."
      );
    }

    interviewId = matchingInterview._id;

    sessionStorage.setItem("interviewId", interviewId);

    return interviewId;
  };

  const prepareCelebrationAudio = () => {
    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContextClass) return;

      if (!celebrationAudioRef.current) {
        celebrationAudioRef.current = new AudioContextClass();
      }

      if (celebrationAudioRef.current.state === "suspended") {
        celebrationAudioRef.current.resume().catch(() => {});
      }
    } catch (audioError) {
      console.warn("Celebration sound is unavailable:", audioError);
    }
  };

  useEffect(() => {
    if (!submitted) return;

    const audioContext = celebrationAudioRef.current;
    if (!audioContext) return;

    const playJingle = () => {
      if (audioContext.state !== "running") return;

      const notes = [
        { frequency: 523.25, start: 0 },
        { frequency: 659.25, start: 0.13 },
        { frequency: 783.99, start: 0.26 },
        { frequency: 1046.5, start: 0.42 },
      ];

      const startAt = audioContext.currentTime + 0.04;

      notes.forEach(({ frequency, start }) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const noteStart = startAt + start;
        const noteEnd = noteStart + 0.34;

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, noteStart);
        gain.gain.setValueAtTime(0.0001, noteStart);
        gain.gain.exponentialRampToValueAtTime(0.13, noteStart + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteEnd);

        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(noteStart);
        oscillator.stop(noteEnd + 0.02);
      });
    };

    if (audioContext.state === "suspended") {
      audioContext.resume().then(playJingle).catch(() => {});
    } else {
      playJingle();
    }
  }, [submitted]);

  const handleSubmit = async () => {
    if (saving) return;

    const unansweredIndex = questions.findIndex(
      (_, index) => !answers[index]?.trim()
    );

    if (unansweredIndex !== -1) {
      setCurrentIndex(unansweredIndex);

      stopVoiceFeatures();

      setError("Please answer all 10 questions before submitting.");

      return;
    }

    stopVoiceFeatures();
    prepareCelebrationAudio();

    setError("");
    setSaving(true);

    try {
      const interviewId = await getInterviewId();

      const formattedAnswers = questions.map((question, index) => ({
        questionNumber: question.questionNumber || index + 1,
        answer: answers[index].trim(),
      }));

      const response = await API.put(
        `/interviews/${interviewId}/answers`,
        {
          answers: formattedAnswers,
        }
      );

      if (response.status !== 200 || !response.data.completed) {
        throw new Error("Answers could not be confirmed as saved.");
      }

      const evaluationResponse = await API.post(
        `/interviews/${interviewId}/evaluate`
      );

      if (
        evaluationResponse.status !== 200 ||
        evaluationResponse.data?.success === false
      ) {
        throw new Error(
          evaluationResponse.data?.message ||
            "Your answers were saved, but the AI evaluation could not be completed. Please try again."
        );
      }

      sessionStorage.setItem(
        "interviewAnswers",
        JSON.stringify(answers)
      );

      setSubmitted(true);
    } catch (err) {
      console.error("Answer submission error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to save your answers. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (submitted) {
    const confettiColors = [
      "#a78bfa",
      "#22d3ee",
      "#f472b6",
      "#facc15",
      "#4ade80",
      "#fb923c",
      "#60a5fa",
    ];

    return (
      <div className="interview-page celebration-page">
        <style>{`
          .celebration-page {
            position: relative;
            isolation: isolate;
            overflow: hidden;
            min-height: 100vh;
            background:
              radial-gradient(circle at 50% 35%, rgba(124, 58, 237, 0.20), transparent 42%),
              #080d19;
          }
          .celebration-confetti-layer {
            position: fixed;
            inset: 0;
            z-index: 20;
            overflow: hidden;
            pointer-events: none;
          }
          .celebration-confetti-piece {
            position: absolute;
            top: -24px;
            width: 9px;
            height: 17px;
            border-radius: 2px;
            opacity: 0;
            animation: celebration-confetti-fall 4.8s cubic-bezier(.2,.65,.35,1) forwards;
          }
          @keyframes celebration-confetti-fall {
            0% { transform: translate3d(0,-30px,0) rotate(0deg); opacity: 0; }
            8% { opacity: 1; }
            82% { opacity: 1; }
            100% { transform: translate3d(35px,110vh,0) rotate(760deg); opacity: 0; }
          }
          .celebration-glow {
            position: absolute;
            width: 360px;
            height: 360px;
            border-radius: 50%;
            background: rgba(124, 58, 237, .18);
            filter: blur(75px);
            pointer-events: none;
            animation: celebration-glow-pulse 2.8s ease-in-out infinite alternate;
          }
          @keyframes celebration-glow-pulse {
            from { transform: scale(.88); opacity: .55; }
            to { transform: scale(1.12); opacity: .95; }
          }
          .celebration-card {
            position: relative;
            z-index: 2;
            width: min(720px, calc(100% - 36px));
            padding: 58px 34px 42px;
            margin: auto;
            text-align: center;
            border: 1px solid rgba(167, 139, 250, .28);
            border-radius: 28px;
            background: linear-gradient(145deg, rgba(25, 32, 55, .97), rgba(15, 20, 38, .98));
            box-shadow: 0 24px 90px rgba(0,0,0,.42), 0 0 55px rgba(124,58,237,.13);
            animation: celebration-card-enter .75s cubic-bezier(.2,.8,.2,1) both;
          }
          @keyframes celebration-card-enter {
            from { opacity: 0; transform: translateY(24px) scale(.96); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
          .celebration-trophy {
            display: grid;
            place-items: center;
            width: 104px;
            height: 104px;
            margin: 0 auto 22px;
            border-radius: 30px;
            color: #fff;
            background: linear-gradient(135deg, #8b5cf6, #6d28d9);
            box-shadow: 0 12px 38px rgba(124,58,237,.42);
            animation: celebration-bounce 1.6s ease-in-out infinite;
          }
          @keyframes celebration-bounce {
            0%, 100% { transform: translateY(0) rotate(-3deg); }
            50% { transform: translateY(-9px) rotate(3deg); }
          }
          .celebration-eyebrow {
            display: inline-flex;
            align-items: center;
            gap: 9px;
            padding: 8px 14px;
            margin-bottom: 14px;
            border: 1px solid rgba(74,222,128,.3);
            border-radius: 999px;
            color: #86efac;
            background: rgba(34,197,94,.09);
            font-size: 12px;
            font-weight: 800;
            letter-spacing: .11em;
          }
          .celebration-live-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: #4ade80;
            box-shadow: 0 0 12px #4ade80;
          }
          .celebration-card h1 {
            margin: 4px 0 12px;
            color: #fff;
            font-size: clamp(30px, 5vw, 43px);
            line-height: 1.15;
            font-weight: 800;
          }
          .celebration-card p {
            max-width: 520px;
            margin: 0 auto 26px;
            color: #b8c3d8;
            font-size: 16px;
            line-height: 1.8;
          }
          .celebration-sparkles {
            margin-bottom: 20px;
            color: #facc15;
            letter-spacing: 13px;
            font-size: 23px;
          }
          .celebration-card .primary-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            min-height: 50px;
            padding: 0 24px;
            border: 0;
            border-radius: 12px;
            color: #fff;
            background: linear-gradient(100deg, #8b5cf6, #6d28d9);
            box-shadow: 0 8px 25px rgba(109,40,217,.3);
            font-weight: 700;
            transition: transform .2s ease, box-shadow .2s ease;
          }
          .celebration-card .primary-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 30px rgba(109,40,217,.42);
          }
          @media (max-width: 520px) {
            .celebration-card { padding: 42px 22px 32px; }
            .celebration-trophy { width: 88px; height: 88px; border-radius: 25px; }
          }
          @media (prefers-reduced-motion: reduce) {
            .celebration-confetti-piece, .celebration-glow, .celebration-card,
            .celebration-trophy { animation: none !important; }
          }
        `}</style>

        <div className="celebration-confetti-layer" aria-hidden="true">
          {Array.from({ length: 72 }, (_, index) => (
            <span
              key={index}
              className="celebration-confetti-piece"
              style={{
                left: `${(index * 37 + 3) % 100}%`,
                backgroundColor: confettiColors[index % confettiColors.length],
                animationDelay: `${(index % 18) * 0.11}s`,
                animationDuration: `${3.8 + (index % 7) * 0.22}s`,
                width: `${7 + (index % 4) * 2}px`,
                height: `${12 + (index % 5) * 2}px`,
                borderRadius: index % 3 === 0 ? "50%" : "2px",
              }}
            />
          ))}
        </div>

        <div
          className="celebration-glow"
          style={{ top: "8%", left: "calc(50% - 180px)" }}
        />

        <div className="celebration-card">
          <div className="celebration-trophy">
            <CheckCircle2 size={54} strokeWidth={2.1} />
          </div>

          <div className="celebration-eyebrow">
            <span className="celebration-live-dot" />
            SUBMISSION SUCCESSFUL
          </div>

          <div className="celebration-sparkles" aria-hidden="true">
            ✦ ✨ ✦
          </div>

          <h1>You Did It! 🎉</h1>
          <p>
            Your interview is complete and your answers have been evaluated.
            Take a moment to celebrate your effort — every practice session
            brings you one step closer to your goals!
          </p>

          <button
            className="primary-btn"
            onClick={() => navigate("/dashboard")}
          >
            Back to Dashboard
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="interview-page">
      <div className="interview-card">
        <div className="interview-header">
          <div className="auth-brand">
            <div className="brand-icon">
              <Brain size={25} />
            </div>
            <span>InterviewAI</span>
          </div>

          <button
            className="back-btn"
            onClick={() => {
              stopVoiceFeatures();
              navigate("/dashboard");
            }}
            disabled={saving}
          >
            Exit Interview
          </button>
        </div>

        <div className="interview-mode-section">
          <p className="interview-mode-label">
            CHOOSE YOUR INTERVIEW MODE
          </p>

          <div className="interview-mode-buttons">
            <button
              type="button"
              className={`interview-mode-btn ${
                mode === "text" ? "active" : ""
              }`}
              onClick={() => handleModeChange("text")}
              disabled={saving}
            >
              <ClipboardList size={19} />
              Text Interview
            </button>

            <button
              type="button"
              className={`interview-mode-btn ${
                mode === "voice" ? "active" : ""
              }`}
              onClick={() => handleModeChange("voice")}
              disabled={saving}
            >
              <Mic size={19} />
              Voice Interview
            </button>
          </div>

          <p className="interview-mode-description">
            {mode === "text"
              ? "Type your answers using the text editor."
              : "Listen to the question and answer using your microphone. You can edit the converted text before submitting."}
          </p>
        </div>

        <div className="interview-progress">
          <div className="interview-progress-text">
            <span>
              QUESTION {currentIndex + 1} OF {questions.length}
            </span>

            <span>
              {Math.round(
                ((currentIndex + 1) / questions.length) * 100
              )}
              %
            </span>
          </div>

          <div className="interview-progress-track">
            <div
              className="interview-progress-fill"
              style={{
                width: `${
                  ((currentIndex + 1) / questions.length) * 100
                }%`,
              }}
            />
          </div>
        </div>

        <div className="interview-question">
          <span className="question-topic">
            {currentQuestion.topic || "General"}
          </span>

          <h1>{currentQuestion.question}</h1>
        </div>

        {mode === "voice" && (
          <div className="voice-controls">
            <div className="voice-controls-heading">
              <Mic size={21} />
              <h3>Voice Interview Controls</h3>
            </div>

            <div className="voice-action-buttons">
              <button
                type="button"
                className="voice-action-btn read-question-btn"
                onClick={handleReadQuestion}
                disabled={saving || isListening}
              >
                <Sparkles size={18} />
                Read Question
              </button>

              {!isListening ? (
                <button
                  type="button"
                  className="voice-action-btn start-recording-btn"
                  onClick={handleStartRecording}
                  disabled={saving}
                >
                  <Mic size={18} />
                  Start Speaking
                </button>
              ) : (
                <button
                  type="button"
                  className="voice-action-btn stop-recording-btn"
                  onClick={handleStopRecording}
                  disabled={saving}
                >
                  <Mic size={18} />
                  Stop Recording
                </button>
              )}
            </div>

            {isListening && (
              <div className="listening-indicator">
                <span className="listening-dot" />
                Listening continuously... Your words will appear as you speak.
              </div>
            )}

            {isListening && (
              <p
                style={{
                  color: "#a78bfa",
                  fontSize: "13px",
                  marginTop: "8px",
                }}
              >
                Live transcription is active. Short pauses should not stop your
                recording.
              </p>
            )}

            {isSpeaking && (
              <div className="speaking-indicator">
                <span className="speaking-dot" />
                Reading the interview question...
              </div>
            )}

            {voiceError && (
              <div className="voice-error-message" role="alert">
                <AlertCircle size={17} />
                {voiceError}
              </div>
            )}
          </div>
        )}

        <div className="interview-answer">
          <label htmlFor="interview-answer">
            {mode === "voice"
              ? "YOUR ANSWER / SPEECH TRANSCRIPT"
              : "YOUR ANSWER"}
          </label>

          <textarea
            id="interview-answer"
            placeholder={
              mode === "voice"
                ? "Your spoken answer will appear here. You can also type or edit your answer..."
                : "Type your answer here..."
            }
            value={displayedAnswer}
            onChange={(e) => handleAnswerChange(e.target.value)}
            rows={9}
            disabled={saving}
          />

          <p>{answers[currentIndex]?.trim().length || 0} characters</p>

          {mode === "voice" && (
            <p style={{ color: "#a78bfa", fontSize: "13px" }}>
              You can edit your speech transcript before moving to the next
              question.
            </p>
          )}
        </div>

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        <div className="interview-navigation">
          <button
            className="back-btn"
            onClick={handlePrevious}
            disabled={currentIndex === 0 || saving}
          >
            Previous
          </button>

          {currentIndex < questions.length - 1 ? (
            <button
              className="primary-btn"
              onClick={handleNext}
              disabled={saving}
            >
              Next Question
              <ArrowRight size={18} />
            </button>
          ) : (
            <button
              className="primary-btn"
              onClick={handleSubmit}
              disabled={saving}
            >
              {saving ? (
                <>
                  <RefreshCw size={18} className="spin-icon" />
                  Saving Answers...
                </>
              ) : (
                <>
                  Submit Interview
                  <Sparkles size={18} />
                </>
              )}
            </button>
          )}
        </div>

        <div className="question-indicators">
          {questions.map((_, index) => (
            <button
              key={index}
              className={`question-indicator ${
                currentIndex === index ? "active" : ""
              } ${answers[index]?.trim() ? "answered" : ""}`}
              onClick={() => {
                if (!saving) {
                  stopVoiceFeatures();
                  setCurrentIndex(index);
                  setError("");
                  setVoiceError("");
                }
              }}
              disabled={saving}
              title={`Question ${index + 1}`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ========================================
// INTERVIEW RESULTS PAGE
// ========================================

function InterviewResults() {
  const navigate = useNavigate();
  const { interviewId } = useParams();

  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await API.get("/interviews/history");
        const interviews = response.data.interviews || [];

        const savedInterview = interviews.find(
          (item) => item._id === interviewId
        );

        if (!savedInterview) {
          throw new Error("Interview results could not be found.");
        }

        setInterview(savedInterview);
      } catch (err) {
        console.error("Interview results loading error:", err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load interview results."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [interviewId]);

  if (loading) {
    return (
      <div className="loading-screen">
        Loading your interview results...
      </div>
    );
  }

  if (error || !interview) {
    return (
      <div className="loading-screen" style={{ padding: "30px" }}>
        <div style={{ maxWidth: "600px", textAlign: "center" }}>
          <AlertCircle size={42} color="#f87171" />
          <h2>Unable to load results</h2>
          <p>{error || "No interview data was found."}</p>

          <button
            className="primary-btn"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const evaluation = interview.evaluation || interview;

  const evaluationItems =
    evaluation.questions ||
    evaluation.evaluations ||
    interview.evaluations ||
    [];

  const questions = (interview.questions || []).map((question, index) => {
    const matchingEvaluation = evaluationItems.find(
      (item) =>
        item.questionNumber ===
        (question.questionNumber || index + 1)
    );

    return {
      ...question,
      ...(matchingEvaluation || {}),
      question: question.question || matchingEvaluation?.question,
      answer: question.answer || matchingEvaluation?.answer || "",
    };
  });

  const scoredQuestions = questions.filter(
    (question) =>
      typeof question.score === "number" &&
      Number.isFinite(question.score)
  );

  const calculatedTotal = scoredQuestions.reduce(
    (total, question) => total + question.score,
    0
  );

  const totalScore =
    typeof evaluation.totalScore === "number"
      ? evaluation.totalScore
      : typeof interview.totalScore === "number"
        ? interview.totalScore
        : calculatedTotal;

  const scoreOutOf = questions.length > 0 ? questions.length * 10 : 100;

  const percentage =
    scoreOutOf > 0
      ? Math.round((totalScore / scoreOutOf) * 100)
      : 0;

  const overallFeedback =
    evaluation.overallFeedback ||
    interview.overallFeedback ||
    "Overall feedback is not available.";

  const strengths = evaluation.strengths || interview.strengths || [];

  const improvements =
    evaluation.improvements || interview.improvements || [];

  const hasEvaluation =
    interview.evaluated ||
    typeof interview.totalScore === "number" ||
    typeof evaluation.totalScore === "number" ||
    scoredQuestions.length > 0;

  if (!hasEvaluation) {
    return (
      <div className="dashboard">
        <aside className="sidebar">
          <div className="auth-brand">
            <div className="brand-icon">
              <Brain size={25} />
            </div>
            <span>InterviewAI</span>
          </div>

          <div className="sidebar-menu">
            <Link
              to="/dashboard"
              className="menu-item"
              style={{ textDecoration: "none" }}
            >
              <Sparkles size={19} />
              Dashboard
            </Link>

            <Link
              to="/analytics"
              className="menu-item"
              style={{ textDecoration: "none" }}
            >
              <TrendingUp size={19} />
              Analytics
            </Link>

            <Link
              to="/history"
              className="menu-item"
              style={{ textDecoration: "none" }}
            >
              <History size={19} />
              Interview History
            </Link>

            <Link
              to="/profile"
              className="menu-item"
              style={{ textDecoration: "none" }}
            >
              <User size={19} />
              My Profile
            </Link>

            {/* NEW: USER FEEDBACK */}
            <Link
              to="/feedback"
              className="menu-item"
              style={{ textDecoration: "none" }}
            >
              <MessageSquare size={19} />
              Feedback
            </Link>
          </div>
        </aside>

        <main className="dashboard-content">
          <div className="profile-card">
            <h2>Evaluation not available</h2>
            <p>
              This interview does not have saved evaluation results yet.
            </p>

            <button
              className="primary-btn"
              onClick={() => navigate("/dashboard")}
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </button>
          </div>
        </main>
      </div>
    );
  }

  const panelStyle = {
    padding: "22px",
    border: "1px solid #35415b",
    borderRadius: "14px",
    backgroundColor: "#131a2b",
    color: "#f8fafc",
  };

  const listStyle = {
    color: "#dbe4f0",
    lineHeight: "1.8",
    paddingLeft: "22px",
  };

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="auth-brand">
          <div className="brand-icon">
            <Brain size={25} />
          </div>
          <span>InterviewAI</span>
        </div>

        <div className="sidebar-menu">
          <Link
            to="/dashboard"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <Sparkles size={19} />
            Dashboard
          </Link>

          <Link
            to="/interview-setup"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <Mic size={19} />
            Mock Interviews
          </Link>

          <Link
            to="/analytics"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <TrendingUp size={19} />
            Analytics
          </Link>

          <Link
            to="/history"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <History size={19} />
            Interview History
          </Link>

          <Link
            to="/profile"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <User size={19} />
            My Profile
          </Link>

          {/* NEW: USER FEEDBACK */}
          <Link
            to="/feedback"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <MessageSquare size={19} />
            Feedback
          </Link>
        </div>
      </aside>

      <main className="dashboard-content">
        <div className="topbar">
          <div>
            <h2>Interview Results</h2>
            <p>Your AI-powered interview performance report</p>
          </div>

          <div className="user-avatar">
            <Award size={21} />
          </div>
        </div>

        <button
          className="back-btn"
          style={{ marginBottom: "22px" }}
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <section style={panelStyle}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "20px",
            }}
          >
            <div>
              <span style={{ color: "#a78bfa", fontWeight: 600 }}>
                PERFORMANCE SUMMARY
              </span>

              <h1 style={{ color: "#ffffff", margin: "10px 0" }}>
                {interview.jobRole || "Mock Interview"}
              </h1>

              <p style={{ color: "#cbd5e1", margin: 0 }}>
                {interview.interviewType || "Interview"} ·{" "}
                {interview.experience || "Experience not specified"} ·{" "}
                {interview.difficulty || "Difficulty not specified"}
              </p>
            </div>

            <div
              style={{
                minWidth: "145px",
                padding: "20px",
                textAlign: "center",
                borderRadius: "14px",
                background: "#102b28",
                border: "1px solid #166534",
              }}
            >
              <div style={{ color: "#86efac", fontSize: "13px" }}>
                TOTAL SCORE
              </div>

              <div
                style={{
                  color: "#4ade80",
                  fontSize: "38px",
                  fontWeight: 800,
                  lineHeight: 1.3,
                }}
              >
                {totalScore}/{scoreOutOf}
              </div>

              <div style={{ color: "#bbf7d0", fontSize: "13px" }}>
                {percentage}% performance
              </div>
            </div>
          </div>

          <div
            style={{
              height: "10px",
              background: "#273449",
              borderRadius: "20px",
              overflow: "hidden",
              marginTop: "22px",
            }}
          >
            <div
              style={{
                width: `${Math.min(Math.max(percentage, 0), 100)}%`,
                height: "100%",
                background: "#22c55e",
                borderRadius: "20px",
              }}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: "14px",
              marginTop: "22px",
            }}
          >
            <div
              style={{
                padding: "15px",
                background: "#0d1423",
                borderRadius: "10px",
              }}
            >
              <span style={{ color: "#94a3b8", fontSize: "13px" }}>
                Questions
              </span>

              <h2 style={{ color: "#ffffff", margin: "7px 0 0" }}>
                {questions.length}
              </h2>
            </div>

            <div
              style={{
                padding: "15px",
                background: "#0d1423",
                borderRadius: "10px",
              }}
            >
              <span style={{ color: "#94a3b8", fontSize: "13px" }}>
                Average per question
              </span>

              <h2 style={{ color: "#ffffff", margin: "7px 0 0" }}>
                {scoredQuestions.length
                  ? `${(calculatedTotal / scoredQuestions.length).toFixed(1)}/10`
                  : "--"}
              </h2>
            </div>

            <div
              style={{
                padding: "15px",
                background: "#0d1423",
                borderRadius: "10px",
              }}
            >
              <span style={{ color: "#94a3b8", fontSize: "13px" }}>
                Evaluated answers
              </span>

              <h2 style={{ color: "#ffffff", margin: "7px 0 0" }}>
                {scoredQuestions.length}/{questions.length}
              </h2>
            </div>
          </div>
        </section>

        <section style={{ ...panelStyle, marginTop: "22px" }}>
          <h2 style={{ color: "#ffffff", marginTop: 0 }}>
            <TrendingUp size={21} style={{ verticalAlign: "middle" }} />{" "}
            Overall AI Feedback
          </h2>

          <p style={{ color: "#dbe4f0", lineHeight: 1.8 }}>
            {overallFeedback}
          </p>
        </section>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "18px",
            marginTop: "22px",
          }}
        >
          <section style={panelStyle}>
            <h2 style={{ color: "#86efac", marginTop: 0 }}>
              <CheckCircle2 size={21} style={{ verticalAlign: "middle" }} />{" "}
              Strengths
            </h2>

            {strengths.length > 0 ? (
              <ul style={listStyle}>
                {strengths.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : (
              <p style={{ color: "#cbd5e1" }}>
                No overall strengths provided.
              </p>
            )}
          </section>

          <section style={panelStyle}>
            <h2 style={{ color: "#fbbf24", marginTop: 0 }}>
              <AlertCircle size={21} style={{ verticalAlign: "middle" }} />{" "}
              Areas to Improve
            </h2>

            {improvements.length > 0 ? (
              <ul style={listStyle}>
                {improvements.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : (
              <p style={{ color: "#cbd5e1" }}>
                No improvement points provided.
              </p>
            )}
          </section>
        </div>

        <section style={{ ...panelStyle, marginTop: "22px" }}>
          <h2 style={{ color: "#ffffff", marginTop: 0 }}>
            <ClipboardList size={22} style={{ verticalAlign: "middle" }} />{" "}
            Question-wise Evaluation
          </h2>

          <div style={{ display: "grid", gap: "16px" }}>
            {questions.map((question, index) => {
              const score =
                typeof question.score === "number"
                  ? question.score
                  : null;

              return (
                <article
                  key={question._id || question.questionNumber || index}
                  style={{
                    padding: "18px",
                    border: "1px solid #35415b",
                    borderRadius: "11px",
                    background: "#0d1423",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "10px",
                    }}
                  >
                    <strong style={{ color: "#ffffff" }}>
                      Question {question.questionNumber || index + 1}
                    </strong>

                    <span
                      style={{
                        padding: "6px 12px",
                        borderRadius: "20px",
                        background:
                          score === null
                            ? "#273449"
                            : score >= 7
                              ? "#123b2b"
                              : "#49351b",
                        color:
                          score === null
                            ? "#cbd5e1"
                            : score >= 7
                              ? "#86efac"
                              : "#fcd34d",
                        fontWeight: 700,
                      }}
                    >
                      {score === null ? "Not scored" : `${score}/10`}
                    </span>
                  </div>

                  <p style={{ color: "#e2e8f0", lineHeight: 1.7 }}>
                    {question.question || "Question text unavailable."}
                  </p>

                  <div style={{ marginTop: "14px" }}>
                    <strong style={{ color: "#a78bfa" }}>Your Answer</strong>

                    <p
                      style={{
                        color: "#cbd5e1",
                        lineHeight: 1.7,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {question.answer || "No answer was saved."}
                    </p>
                  </div>

                  {question.feedback && (
                    <div style={{ marginTop: "12px" }}>
                      <strong style={{ color: "#a78bfa" }}>
                        AI Feedback
                      </strong>

                      <p style={{ color: "#dbe4f0", lineHeight: 1.7 }}>
                        {question.feedback}
                      </p>
                    </div>
                  )}

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(190px, 1fr))",
                      gap: "14px",
                      marginTop: "12px",
                    }}
                  >
                    <div>
                      <strong style={{ color: "#86efac" }}>Strengths</strong>

                      {question.strengths?.length ? (
                        <ul style={listStyle}>
                          {question.strengths.map((item, itemIndex) => (
                            <li key={itemIndex}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <p style={{ color: "#94a3b8" }}>
                          No specific strengths listed.
                        </p>
                      )}
                    </div>

                    <div>
                      <strong style={{ color: "#fbbf24" }}>
                        Improvements
                      </strong>

                      {question.improvements?.length ? (
                        <ul style={listStyle}>
                          {question.improvements.map((item, itemIndex) => (
                            <li key={itemIndex}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <p style={{ color: "#94a3b8" }}>
                          No specific improvements listed.
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <button
          className="primary-btn"
          style={{ marginTop: "22px" }}
          onClick={() => navigate("/interview-setup")}
        >
          <Mic size={18} />
          Start Another Mock Interview
        </button>
      </main>
    </div>
  );
}

// ========================================
// MAIN APPLICATION ROUTES
// ROLE-BASED AUTHENTICATION
// ========================================

function AppRoutes() {
  const location = useLocation();

  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(
    Boolean(localStorage.getItem("token"))
  );

  useEffect(() => {
    const verifyAuthentication = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setAuthUser(null);
        setAuthLoading(false);
        return;
      }

      try {
        const response = await API.get("/auth/profile");

        if (!response.data.user) {
          throw new Error("User profile could not be verified.");
        }

        setAuthUser(response.data.user);
      } catch (error) {
        console.error("Authentication verification failed:", error);

        localStorage.removeItem("token");
        setAuthUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    verifyAuthentication();
  }, []);

  const handleAuthenticated = (user) => {
    setAuthUser(user);
  };

  const hasToken = Boolean(localStorage.getItem("token"));

  if (authLoading) {
    return (
      <div className="loading-screen">
        Verifying your account...
      </div>
    );
  }

  const guestRoute = (element) => {
    if (hasToken && authUser) {
      return (
        <Navigate
          to={authUser.role === "admin" ? "/admin" : "/dashboard"}
          replace
        />
      );
    }

    return element;
  };

  const userRoute = (element) => {
    if (!hasToken || !authUser) {
      return <Navigate to="/" replace />;
    }

    if (authUser.role === "admin") {
      return <Navigate to="/admin" replace />;
    }

    return element;
  };

  const adminRoute = (element) => {
    if (!hasToken || !authUser) {
      return <Navigate to="/" replace />;
    }

    if (authUser.role !== "admin") {
      return <Navigate to="/dashboard" replace />;
    }

    return element;
  };

  return (
    <Routes>
      {/* LOGIN */}
      <Route
        path="/"
        element={
          guestRoute(
            <Login onAuthenticated={handleAuthenticated} />
          )
        }
      />

      {/* REGISTER */}
      <Route
        path="/register"
        element={guestRoute(<Register />)}
      />

      {/* FORGOT PASSWORD */}
      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />

      {/* RESET PASSWORD */}
      <Route
        path="/reset-password/:token"
        element={<ResetPassword />}
      />

      {/* ADMIN PORTAL */}
      <Route
        path="/admin"
        element={adminRoute(<AdminDashboard />)}
      />

      {/* USER DASHBOARD */}
      <Route
        path="/dashboard"
        element={userRoute(<Dashboard />)}
      />

      {/* INTERVIEW SETUP */}
      <Route
        path="/interview-setup"
        element={userRoute(<InterviewSetup />)}
      />

      {/* INTERVIEW */}
      <Route
        path="/interview"
        element={userRoute(<Interview />)}
      />

      {/* INTERVIEW RESULTS */}
      <Route
        path="/interview-results/:interviewId"
        element={userRoute(<InterviewResults />)}
      />

      {/* PERFORMANCE ANALYTICS */}
      <Route
        path="/analytics"
        element={userRoute(<PerformanceAnalytics />)}
      />

      {/* INTERVIEW HISTORY */}
      <Route
        path="/history"
        element={userRoute(<InterviewHistory />)}
      />

      {/* NOTIFICATIONS PAGE */}
      <Route
        path="/notifications"
        element={userRoute(<Notifications />)}
      />

      {/* USER PROFILE */}
      <Route
        path="/profile"
        element={userRoute(<UserProfile />)}
      />

      {/* NEW: USER FEEDBACK PAGE */}
      <Route
        path="/feedback"
        element={userRoute(<UserFeedback />)}
      />

      {/* UNKNOWN ROUTES */}
      <Route
        path="*"
        element={
          <Navigate
            to={
              hasToken && authUser
                ? authUser.role === "admin"
                  ? "/admin"
                  : "/dashboard"
                : "/"
            }
            replace
          />
        }
      />
    </Routes>
  );
}

// ========================================
// ROOT APPLICATION
// ========================================

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
