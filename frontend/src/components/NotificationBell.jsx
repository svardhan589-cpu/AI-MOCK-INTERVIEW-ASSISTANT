
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Check, Trash2, X, BellRing } from "lucide-react";
import API from "../services/api";
import "./NotificationBell.css";

function NotificationBell() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
          "Unable to load notifications."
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
      await API.patch(`/notifications/${notificationId}/read`);
      await fetchNotifications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to mark notification as read."
      );
    }
  };

  const handleDelete = async (event, notificationId) => {
    event.stopPropagation();

    try {
      await API.delete(`/notifications/${notificationId}`);
      await fetchNotifications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete notification."
      );
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.readAt) {
      await handleMarkRead(notification._id);
    }

    setIsOpen(false);
    navigate("/notifications");
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className="notification-bell-wrapper">
      <button
        type="button"
        className={`notification-bell-button ${
          isOpen ? "active" : ""
        }`}
        onClick={() => {
          setIsOpen((previous) => !previous);
          if (!isOpen) fetchNotifications();
        }}
        aria-label="Notifications"
        title="Notifications"
      >
        {unreadCount > 0 ? (
          <BellRing size={21} />
        ) : (
          <Bell size={21} />
        )}

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            className="notification-dropdown-backdrop"
            aria-label="Close notifications"
            onClick={() => setIsOpen(false)}
          />

          <div className="notification-dropdown">
            <div className="notification-dropdown-header">
              <div>
                <h3>Notifications</h3>
                <p>
                  {unreadCount > 0
                    ? `${unreadCount} unread notification${
                        unreadCount === 1 ? "" : "s"
                      }`
                    : "You're all caught up"}
                </p>
              </div>

              <button
                type="button"
                className="notification-close-button"
                onClick={() => setIsOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {error && (
              <p className="notification-error">{error}</p>
            )}

            <div className="notification-dropdown-list">
              {loading && notifications.length === 0 ? (
                <div className="notification-empty">
                  Loading notifications...
                </div>
              ) : notifications.length === 0 ? (
                <div className="notification-empty">
                  <Bell size={28} />
                  <p>No notifications yet</p>
                </div>
              ) : (
                notifications.slice(0, 5).map((notification) => (
                  <div
                    key={notification._id}
                    className={`notification-dropdown-item ${
                      !notification.readAt ? "unread" : ""
                    }`}
                    onClick={() =>
                      handleNotificationClick(notification)
                    }
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        handleNotificationClick(notification);
                      }
                    }}
                  >
                    <div className="notification-item-content">
                      <div className="notification-item-title-row">
                        <strong>{notification.title}</strong>
                        {!notification.readAt && (
                          <span className="notification-unread-dot" />
                        )}
                      </div>

                      <p>{notification.message}</p>

                      <span className="notification-item-date">
                        {formatDate(notification.createdAt)}
                      </span>
                    </div>

                    <div className="notification-item-actions">
                      {!notification.readAt && (
                        <button
                          type="button"
                          title="Mark as read"
                          aria-label="Mark as read"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleMarkRead(notification._id);
                          }}
                        >
                          <Check size={15} />
                        </button>
                      )}

                      <button
                        type="button"
                        title="Delete notification"
                        aria-label="Delete notification"
                        onClick={(event) =>
                          handleDelete(event, notification._id)
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <button
              type="button"
              className="notification-view-all"
              onClick={() => {
                setIsOpen(false);
                navigate("/notifications");
              }}
            >
              View all notifications
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default NotificationBell;
