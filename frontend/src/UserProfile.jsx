
import { useEffect, useState } from "react";

import {
  ArrowLeft,
  User,
  Mail,
  Lock,
  Calendar,
  Save,
  RefreshCw,
  ShieldCheck,
  History,
  Award,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import API from "./services/api";
import "./App.css";

function UserProfile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [interviews, setInterviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [profileMessage, setProfileMessage] = useState({
    type: "",
    text: "",
  });

  const [passwordMessage, setPasswordMessage] = useState({
    type: "",
    text: "",
  });

  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // Load user profile and interview history.
  const fetchProfileData = async () => {
    try {
      setLoading(true);

      const [profileResult, historyResult] =
        await Promise.allSettled([
          API.get("/auth/profile"),
          API.get("/interviews/history"),
        ]);

      // Profile is required.
      if (profileResult.status === "rejected") {
        throw profileResult.reason;
      }

      const profileData = profileResult.value.data;

      const currentUser =
        profileData.user || profileData;

      setUser(currentUser);

      setProfileForm({
        name: currentUser.name || "",
        email: currentUser.email || "",
      });

      // History is optional for loading the profile.
      if (historyResult.status === "fulfilled") {
        const historyData =
          historyResult.value.data?.interviews;

        setInterviews(
          Array.isArray(historyData) ? historyData : []
        );
      } else {
        console.error(
          "Unable to load profile interview statistics:",
          historyResult.reason
        );

        setInterviews([]);
      }
    } catch (error) {
      console.error("Profile loading error:", error);

      setProfileMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to load your profile. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  // Update profile form fields.
  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfileForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Update password form fields.
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Update name and email.
  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    setProfileMessage({
      type: "",
      text: "",
    });

    const name = profileForm.name.trim();
    const email = profileForm.email.trim().toLowerCase();

    if (!name || !email) {
      setProfileMessage({
        type: "error",
        text: "Name and email are required.",
      });
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      setProfileMessage({
        type: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }

    try {
      setSavingProfile(true);

      const response = await API.put("/auth/profile", {
        name,
        email,
      });

      const updatedUser =
        response.data.user || response.data;

      setUser(updatedUser);

      setProfileForm({
        name: updatedUser.name || name,
        email: updatedUser.email || email,
      });

      setProfileMessage({
        type: "success",
        text:
          response.data.message ||
          "Your profile has been updated successfully.",
      });
    } catch (error) {
      console.error("Profile update error:", error);

      setProfileMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to update your profile. Please try again.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  // Change account password.
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setPasswordMessage({
      type: "",
      text: "",
    });

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "Please fill in all password fields.",
      });
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMessage({
        type: "error",
        text: "New password must contain at least 6 characters.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordMessage({
        type: "error",
        text: "Your new password must be different from your current password.",
      });
      return;
    }

    try {
      setChangingPassword(true);

      const response = await API.put(
        "/auth/change-password",
        {
          currentPassword,
          newPassword,
        }
      );

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setPasswordMessage({
        type: "success",
        text:
          response.data.message ||
          "Your password has been changed successfully.",
      });
    } catch (error) {
      console.error("Password change error:", error);

      setPasswordMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to change your password. Please try again.",
      });
    } finally {
      setChangingPassword(false);
    }
  };

  // Password visibility.
  const togglePasswordVisibility = (field) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }));
  };

  // Interview statistics.
  const evaluatedInterviews = interviews.filter(
    (interview) => interview.evaluated === true
  );

  const completedInterviews = interviews.filter(
    (interview) => interview.completed === true
  );

  const validScores = evaluatedInterviews
    .map((interview) => Number(interview.totalScore))
    .filter((score) => Number.isFinite(score));

  const averageScore =
    validScores.length > 0
      ? (
          validScores.reduce((total, score) => total + score, 0) /
          validScores.length
        ).toFixed(1)
      : "N/A";

  const totalQuestions = interviews.reduce(
    (total, interview) => {
      return (
        total +
        (Array.isArray(interview.questions)
          ? interview.questions.length
          : 0)
      );
    },
    0
  );

  // Format account creation date.
  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="dashboard-container profile-page">
        <main className="main-content">
          <div className="profile-loading">
            <RefreshCw size={30} className="spin-icon" />
            <p>Loading your profile...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="dashboard-container profile-page">
        <main className="main-content">
          <div className="profile-empty">
            <AlertCircle size={35} />
            <h2>Unable to Load Profile</h2>
            <p>
              {profileMessage.text ||
                "Please try loading your profile again."}
            </p>

            <button
              className="primary-btn"
              onClick={fetchProfileData}
            >
              <RefreshCw size={17} />
              Try Again
            </button>

            <button
              className="secondary-btn"
              onClick={() => navigate("/dashboard")}
            >
              Back to Dashboard
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-container profile-page">
      <main className="main-content">

        {/* Page Header */}
        <div className="profile-header">
          <div>
            <h1>
              <User size={28} />
              My Profile
            </h1>

            <p>
              Manage your personal information and account security.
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

        {/* Profile Information */}
        <section className="profile-section">

          <div className="profile-section-header">
            <div>
              <h2>
                <User size={20} />
                Personal Information
              </h2>

              <p>Update your name and email address.</p>
            </div>
          </div>

          <form
            className="profile-form"
            onSubmit={handleProfileSubmit}
          >
            <div className="profile-form-grid">

              <div className="profile-field">
                <label htmlFor="profile-name">
                  Full Name
                </label>

                <div className="profile-input-wrapper">
                  <User size={18} />

                  <input
                    id="profile-name"
                    type="text"
                    name="name"
                    value={profileForm.name}
                    onChange={handleProfileChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              </div>

              <div className="profile-field">
                <label htmlFor="profile-email">
                  Email Address
                </label>

                <div className="profile-input-wrapper">
                  <Mail size={18} />

                  <input
                    id="profile-email"
                    type="email"
                    name="email"
                    value={profileForm.email}
                    onChange={handleProfileChange}
                    placeholder="Enter your email address"
                    required
                  />
                </div>
              </div>

            </div>

            {profileMessage.text && (
              <div
                className={`profile-message ${profileMessage.type}`}
              >
                {profileMessage.type === "success" ? (
                  <CheckCircle size={17} />
                ) : (
                  <AlertCircle size={17} />
                )}

                {profileMessage.text}
              </div>
            )}

            <div className="profile-actions">
              <button
                type="submit"
                className="primary-btn"
                disabled={savingProfile}
              >
                {savingProfile ? (
                  <>
                    <RefreshCw size={17} className="spin-icon" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>

        </section>

        {/* Account Information */}
        <section className="profile-section">

          <div className="profile-section-header">
            <div>
              <h2>
                <ShieldCheck size={20} />
                Account Information
              </h2>

              <p>Details about your account.</p>
            </div>
          </div>

          <div className="profile-account-info">

            <div className="profile-info-item">
              <div className="profile-info-icon">
                <User size={20} />
              </div>

              <div>
                <span>Account Name</span>
                <strong>{user.name}</strong>
              </div>
            </div>

            <div className="profile-info-item">
              <div className="profile-info-icon">
                <Mail size={20} />
              </div>

              <div>
                <span>Email Address</span>
                <strong>{user.email}</strong>
              </div>
            </div>

            <div className="profile-info-item">
              <div className="profile-info-icon">
                <Calendar size={20} />
              </div>

              <div>
                <span>Account Created</span>
                <strong>{formatDate(user.createdAt)}</strong>
              </div>
            </div>

            <div className="profile-info-item">
              <div className="profile-info-icon">
                <ShieldCheck size={20} />
              </div>

              <div>
                <span>Account Status</span>
                <strong>Active</strong>
              </div>
            </div>

          </div>
        </section>

        {/* Interview Activity */}
        <section className="profile-section">

          <div className="profile-section-header">
            <div>
              <h2>
                <History size={20} />
                Interview Activity
              </h2>

              <p>Your overall interview preparation progress.</p>
            </div>
          </div>

          <div className="profile-activity-grid">

            <div className="profile-activity-card">
              <History size={23} />
              <h3>{interviews.length}</h3>
              <p>Total Interviews</p>
            </div>

            <div className="profile-activity-card">
              <CheckCircle size={23} />
              <h3>{completedInterviews.length}</h3>
              <p>Completed Interviews</p>
            </div>

            <div className="profile-activity-card">
              <Award size={23} />
              <h3>{evaluatedInterviews.length}</h3>
              <p>Evaluated Interviews</p>
            </div>

            <div className="profile-activity-card">
              <ClipboardListIcon />
              <h3>{totalQuestions}</h3>
              <p>Total Questions</p>
            </div>

            <div className="profile-activity-card">
              <Award size={23} />
              <h3>{averageScore}</h3>
              <p>Average Score</p>
            </div>

          </div>

          <button
            className="profile-secondary-btn"
            onClick={() => navigate("/history")}
          >
            <History size={17} />
            View Interview History
          </button>

        </section>

        {/* Change Password */}
        <section className="profile-section">

          <div className="profile-section-header">
            <div>
              <h2>
                <Lock size={20} />
                Change Password
              </h2>

              <p>
                Verify your current password before setting a new one.
              </p>
            </div>
          </div>

          <form
            className="profile-form"
            onSubmit={handlePasswordSubmit}
          >

            <div className="profile-form-grid">

              <div className="profile-field">
                <label htmlFor="current-password">
                  Current Password
                </label>

                <div className="profile-input-wrapper">
                  <Lock size={18} />

                  <input
                    id="current-password"
                    type={
                      showPasswords.current ? "text" : "password"
                    }
                    name="currentPassword"
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter current password"
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      togglePasswordVisibility("current")
                    }
                    aria-label="Toggle current password visibility"
                  >
                    {showPasswords.current ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <div className="profile-field">
                <label htmlFor="new-password">
                  New Password
                </label>

                <div className="profile-input-wrapper">
                  <Lock size={18} />

                  <input
                    id="new-password"
                    type={
                      showPasswords.new ? "text" : "password"
                    }
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter new password"
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      togglePasswordVisibility("new")
                    }
                    aria-label="Toggle new password visibility"
                  >
                    {showPasswords.new ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <div className="profile-field">
                <label htmlFor="confirm-password">
                  Confirm New Password
                </label>

                <div className="profile-input-wrapper">
                  <Lock size={18} />

                  <input
                    id="confirm-password"
                    type={
                      showPasswords.confirm ? "text" : "password"
                    }
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      togglePasswordVisibility("confirm")
                    }
                    aria-label="Toggle confirmation password visibility"
                  >
                    {showPasswords.confirm ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

            </div>

            {passwordMessage.text && (
              <div
                className={`profile-message ${passwordMessage.type}`}
              >
                {passwordMessage.type === "success" ? (
                  <CheckCircle size={17} />
                ) : (
                  <AlertCircle size={17} />
                )}

                {passwordMessage.text}
              </div>
            )}

            <div className="profile-actions">
              <button
                type="submit"
                className="primary-btn"
                disabled={changingPassword}
              >
                {changingPassword ? (
                  <>
                    <RefreshCw size={17} className="spin-icon" />
                    Updating Password...
                  </>
                ) : (
                  <>
                    <Lock size={17} />
                    Change Password
                  </>
                )}
              </button>
            </div>

          </form>

        </section>

      </main>
    </div>
  );
}

// Small icon component for question statistics.
function ClipboardListIcon() {
  return <History size={23} />;
}

export default UserProfile;
