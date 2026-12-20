
import { useEffect, useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  RefreshCw,
  Trophy,
  Megaphone,
  Info,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "./services/api";
import "./Notifications.css";

function Notifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/notifications");
      const data = response.data;

      setNotifications(data.notifications || []);
      setUnreadCount(
        typeof data.unreadCount === "number"
          ? data.unreadCount
          : (data.notifications || []).filter(
              (item) => !item.readAt
            ).length
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load notifications. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (notificationId) => {
    try {
      setActionLoading(true);
      await API.patch(`/notifications/${notificationId}/read`);
      await fetchNotifications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to mark notification as read."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;

    try {
      setActionLoading(true);
      setError("");

      await API.patch("/notifications/read-all");
      await fetchNotifications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to mark all notifications as read."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (notificationId) => {
    try {
      setActionLoading(true);
      setError("");

      await API.delete(`/notifications/${notificationId}`);
      await fetchNotifications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete notification."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "achievement":
        return <Trophy size={20} />;

      case "announcement":
        return <Megaphone size={20} />;

      default:
        return <Info size={20} />;
    }
  };

  return (
    <div className="notifications-page">
      <div className="notifications-page-header">
        <div className="notifications-heading">
          <button
            type="button"
            className="notifications-back-button"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <div className="notifications-title-row">
            <div className="notifications-title-icon">
              <Bell size={25} />
            </div>

            <div>
              <h1>Notifications</h1>
              <p>
                Stay updated with announcements and achievements.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="notifications-refresh-button"
          onClick={fetchNotifications}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="notifications-summary">
        <div className="notifications-summary-card">
          <span>Total Notifications</span>
          <strong>{notifications.length}</strong>
        </div>

        <div className="notifications-summary-card">
          <span>Unread Notifications</span>
          <strong>{unreadCount}</strong>
        </div>

        <div className="notifications-summary-card">
          <span>Read Notifications</span>
          <strong>{notifications.length - unreadCount}</strong>
        </div>
      </div>

      <div className="notifications-list-header">
        <div>
          <h2>All Notifications</h2>
          <p>Your latest updates and messages.</p>
        </div>

        <button
          type="button"
          className="notifications-mark-all-button"
          onClick={handleMarkAllRead}
          disabled={actionLoading || unreadCount === 0}
        >
          <CheckCheck size={16} />
          Mark all as read
        </button>
      </div>

      {error && (
        <div className="notifications-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="notifications-state">
          <RefreshCw size={24} className="notifications-spinner" />
          <p>Loading your notifications...</p>
        </div>
      ) : notifications.length === 0 ? (
        <div className="notifications-state notifications-empty-state">
          <Bell size={38} />
          <h3>No notifications yet</h3>
          <p>
            When you receive announcements or achievements, they
            will appear here.
          </p>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map((notification) => (
            <div
              key={notification._id}
              className={`notifications-card ${
                !notification.readAt ? "notification-card-unread" : ""
              }`}
            >
              <div
                className={`notifications-card-icon notification-type-${notification.type}`}
              >
                {getNotificationIcon(notification.type)}
              </div>

              <div className="notifications-card-content">
                <div className="notifications-card-title-row">
                  <h3>{notification.title}</h3>

                  {!notification.readAt && (
                    <span className="notifications-new-label">
                      New
                    </span>
                  )}
                </div>

                <p>{notification.message}</p>

                <div className="notifications-card-meta">
                  <span className="notifications-type-label">
                    {notification.type || "Notification"}
                  </span>

                  <span>{formatDate(notification.createdAt)}</span>
                </div>
              </div>

              <div className="notifications-card-actions">
                {!notification.readAt && (
                  <button
                    type="button"
                    title="Mark as read"
                    aria-label="Mark as read"
                    disabled={actionLoading}
                    onClick={() => handleMarkRead(notification._id)}
                  >
                    <Check size={17} />
                  </button>
                )}

                <button
                  type="button"
                  title="Delete notification"
                  aria-label="Delete notification"
                  disabled={actionLoading}
                  onClick={() => handleDelete(notification._id)}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;