
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Star,
  Send,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import API from "./services/api";

const categories = [
  "General Feedback",
  "Bug Report",
  "Feature Request",
  "UI/UX Suggestion",
];

function UserFeedback() {
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState("General Feedback");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [feedbackHistory, setFeedbackHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/feedback/my");

      setFeedbackHistory(
        Array.isArray(response.data.feedback)
          ? response.data.feedback
          : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your feedback history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (rating < 1 || rating > 5) {
      setError("Please select a star rating.");
      return;
    }

    if (!subject.trim() || !message.trim()) {
      setError("Please fill in both subject and message.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await API.post("/feedback", {
        rating,
        category,
        subject: subject.trim(),
        message: message.trim(),
      });

      setSuccess(
        response.data.message || "Feedback submitted successfully!"
      );

      setRating(0);
      setCategory("General Feedback");
      setSubject("");
      setMessage("");

      await fetchFeedback();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit feedback. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusIcon = (status) => {
    if (status === "Resolved") {
      return <CheckCircle2 size={16} />;
    }

    if (status === "In Progress") {
      return <RefreshCw size={16} />;
    }

    return <Clock size={16} />;
  };

  const getStatusClass = (status) => {
    if (status === "Resolved") return "feedback-status resolved";
    if (status === "In Progress") return "feedback-status in-progress";
    return "feedback-status pending";
  };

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

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.clear();
    window.location.href = "/";
  };

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="auth-brand">
          <div className="brand-icon">AI</div>
          <span>InterviewAI</span>
        </div>

        <nav className="sidebar-menu">
          <Link to="/dashboard" className="menu-item">
            Dashboard
          </Link>

          <Link to="/interview-setup" className="menu-item">
            Mock Interviews
          </Link>

          <Link to="/analytics" className="menu-item">
            Analytics
          </Link>

          <Link to="/history" className="menu-item">
            Interview History
          </Link>

          <Link to="/notifications" className="menu-item">
            Notifications
          </Link>

          <Link to="/profile" className="menu-item">
            My Profile
          </Link>

          <Link to="/feedback" className="menu-item active">
            <MessageSquare size={17} />
            Feedback
          </Link>
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="dashboard-content">
        <div className="topbar">
          <div>
            <h2>Feedback & Support</h2>
            <p>Share your experience and help us improve InterviewAI.</p>
          </div>
        </div>

        <section className="feedback-page">
          <div className="feedback-intro">
            <div className="feedback-icon">
              <MessageSquare size={26} />
            </div>

            <div>
              <h2>We value your feedback!</h2>
              <p>
                Tell us what you think, report an issue, or suggest a new
                feature.
              </p>
            </div>
          </div>

          <div className="feedback-form-card">
            <h3>Submit Feedback</h3>
            <p className="feedback-description">
              Your suggestions help us make the interview experience better.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="feedback-field">
                <label>How would you rate your experience?</label>

                <div className="feedback-stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`feedback-star ${
                        star <= rating ? "selected" : ""
                      }`}
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} out of 5`}
                    >
                      <Star
                        size={30}
                        fill={star <= rating ? "currentColor" : "none"}
                      />
                    </button>
                  ))}
                </div>

                <small>
                  {rating === 0
                    ? "Select a rating"
                    : `${rating} out of 5 stars`}
                </small>
              </div>

              <div className="feedback-field">
                <label htmlFor="feedback-category">Feedback Category</label>

                <select
                  id="feedback-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="feedback-field">
                <label htmlFor="feedback-subject">Subject</label>

                <input
                  id="feedback-subject"
                  type="text"
                  placeholder="Enter a short subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  maxLength={120}
                  required
                />
              </div>

              <div className="feedback-field">
                <label htmlFor="feedback-message">Your Feedback</label>

                <textarea
                  id="feedback-message"
                  placeholder="Describe your experience, issue, or suggestion..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  maxLength={2000}
                  required
                />

                <small>{message.length}/2000 characters</small>
              </div>

              {error && (
                <div className="feedback-alert error">
                  <AlertCircle size={17} />
                  {error}
                </div>
              )}

              {success && (
                <div className="feedback-alert success">
                  <CheckCircle2 size={17} />
                  {success}
                </div>
              )}

              <button
                type="submit"
                className="feedback-submit-btn"
                disabled={submitting}
              >
                <Send size={17} />
                {submitting ? "Submitting..." : "Submit Feedback"}
              </button>
            </form>
          </div>

          <div className="feedback-history-section">
            <div className="feedback-history-heading">
              <div>
                <h3>My Previous Feedback</h3>
                <p>Track the status of feedback you have submitted.</p>
              </div>

              <button
                type="button"
                className="feedback-refresh-btn"
                onClick={fetchFeedback}
                disabled={loading}
                title="Refresh feedback history"
              >
                <RefreshCw size={17} />
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="feedback-empty">
                Loading your feedback...
              </div>
            ) : feedbackHistory.length === 0 ? (
              <div className="feedback-empty">
                <MessageSquare size={35} />
                <h4>No feedback submitted yet</h4>
                <p>Your submitted feedback will appear here.</p>
              </div>
            ) : (
              <div className="feedback-history-list">
                {feedbackHistory.map((item) => (
                  <article className="feedback-history-card" key={item._id}>
                    <div className="feedback-history-top">
                      <div>
                        <h4>{item.subject}</h4>
                        <p>
                          {item.category} · {formatDate(item.createdAt)}
                        </p>
                      </div>

                      <span className={getStatusClass(item.status)}>
                        {getStatusIcon(item.status)}
                        {item.status || "Pending"}
                      </span>
                    </div>

                    <div className="feedback-history-rating">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={15}
                          fill={
                            star <= (item.rating || 0)
                              ? "currentColor"
                              : "none"
                          }
                        />
                      ))}
                    </div>

                    <p className="feedback-history-message">
                      {item.message}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default UserFeedback;
