
import { useState } from "react";
import { Link } from "react-router-dom";
import { Brain, Mail, ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";
import API from "./services/api";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await API.post("/auth/forgot-password", {
        email: email.trim().toLowerCase(),
      });

      setSuccess(
        response.data.message ||
        "If an account exists with this email, a password-reset link has been sent."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to process your request. Please try again."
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
          <Mail size={25} />
        </div>

        <h1>Forgot Password?</h1>

        <p className="subtitle">
          Enter your registered email address. We'll send you a link
          to reset your password.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Email address</label>

          <div className="input-box">
            <Mail size={19} />

            <input
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="error-message" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="success-message" role="status">
              <CheckCircle2 size={18} />
              {success}
            </div>
          )}

          <button
            type="submit"
            className="primary-btn"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Link"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p className="switch-text">
          <Link to="/">
            <ArrowLeft size={15} style={{ verticalAlign: "middle" }} />{" "}
            Back to Sign In
          </Link>
        </p>
      </div>

      <p className="footer-text">
        Secure your account and continue your interview preparation.
      </p>
    </div>
  );
}

export default ForgotPassword;
