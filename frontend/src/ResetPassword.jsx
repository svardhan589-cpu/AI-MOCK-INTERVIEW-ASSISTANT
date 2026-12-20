
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Brain,
  Lock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import API from "./services/api";

function ResetPassword() {
  const navigate = useNavigate();
  const { token } = useParams();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await API.post(`/auth/reset-password/${token}`, {
        password,
        confirmPassword,
      });

      setSuccess(true);
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Password reset failed. The link may have expired."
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
          <Lock size={25} />
        </div>

        {success ? (
          <>
            <h1>Password Updated!</h1>

            <p className="subtitle">
              Your password has been reset successfully.
              You can now sign in using your new password.
            </p>

            <div className="success-message" role="status">
              <CheckCircle2 size={19} />
              Password changed successfully.
            </div>

            <button
              type="button"
              className="primary-btn"
              onClick={() => navigate("/", { replace: true })}
            >
              Continue to Sign In
              <ArrowRight size={18} />
            </button>
          </>
        ) : (
          <>
            <h1>Reset Password</h1>

            <p className="subtitle">
              Create a new password for your InterviewAI account.
            </p>

            <form onSubmit={handleSubmit}>
              <label>New password</label>

              <div className="input-box">
                <Lock size={19} />

                <input
                  type="password"
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>

              <label>Confirm new password</label>

              <div className="input-box">
                <Lock size={19} />

                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>

              {error && (
                <div className="error-message" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="primary-btn"
                disabled={loading}
              >
                {loading ? "Updating Password..." : "Reset Password"}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            <p className="switch-text">
              <Link to="/">
                <ArrowLeft size={15} style={{ verticalAlign: "middle" }} />{" "}
                Back to Sign In
              </Link>
            </p>
          </>
        )}
      </div>

      <p className="footer-text">
        Your account security matters to us.
      </p>
    </div>
  );
}

export default ResetPassword;
