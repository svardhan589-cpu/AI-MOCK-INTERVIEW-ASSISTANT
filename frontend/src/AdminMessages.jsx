
import { useEffect, useState } from "react";
import {
  MessageSquare,
  Send,
  Search,
  RefreshCw,
  Trash2,
  Users,
  UserRound,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Mail,
  Clock,
} from "lucide-react";

import api from "./services/api";

const AdminMessages = () => {
  const [recipientType, setRecipientType] = useState("individual");

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [userPage, setUserPage] = useState(1);
  const [userPagination, setUserPagination] = useState(null);
  const [usersLoading, setUsersLoading] = useState(false);

  const [history, setHistory] = useState([]);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPagination, setHistoryPagination] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [sending, setSending] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // LOAD USERS FOR RECIPIENT SELECTION

  const loadUsers = async (currentPage = 1, keyword = "") => {
    try {
      setUsersLoading(true);

      const response = await api.get("/admin/notifications/users", {
        params: {
          page: currentPage,
          limit: 50,
          search: keyword,
        },
      });

      setUsers(response.data.users || []);
      setUserPagination(response.data.pagination || null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load users."
      );
    } finally {
      setUsersLoading(false);
    }
  };

  // LOAD ANNOUNCEMENT HISTORY

  const loadHistory = async (currentPage = 1) => {
    try {
      setHistoryLoading(true);

      const response = await api.get("/admin/notifications/history", {
        params: {
          page: currentPage,
          limit: 10,
          type: "announcement",
        },
      });

      const records =
        response.data.notifications ||
        response.data.history ||
        response.data.messages ||
        [];

      setHistory(records);
      setHistoryPagination(response.data.pagination || null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load announcement history."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  // INITIAL HISTORY LOAD

  useEffect(() => {
    loadHistory(1);
  }, []);

  // SEARCH USERS

  useEffect(() => {
    if (recipientType === "all") return;

    const timeout = setTimeout(() => {
      setUserPage(1);
      loadUsers(1, userSearch);
    }, 350);

    return () => clearTimeout(timeout);
  }, [userSearch, recipientType]);

  // CHANGE RECIPIENT TYPE

  const handleRecipientChange = (type) => {
    setRecipientType(type);
    setSelectedUserIds([]);
    setUserSearch("");
    setUserPage(1);
    setError("");
    setSuccess("");

    if (type !== "all") {
      loadUsers(1, "");
    }
  };

  // SELECT OR DESELECT USER

  const toggleUser = (userId) => {
    setSelectedUserIds((previous) => {
      if (recipientType === "individual") {
        return previous.includes(userId) ? [] : [userId];
      }

      if (previous.includes(userId)) {
        return previous.filter((id) => id !== userId);
      }

      return [...previous, userId];
    });
  };

  // SEND ANNOUNCEMENT

  const handleSend = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const cleanTitle = title.trim();
    const cleanMessage = message.trim();

    if (!cleanTitle) {
      setError("Please enter an announcement title.");
      return;
    }

    if (cleanTitle.length > 120) {
      setError("Title cannot exceed 120 characters.");
      return;
    }

    if (!cleanMessage) {
      setError("Please enter your announcement message.");
      return;
    }

    if (cleanMessage.length > 1000) {
      setError("Message cannot exceed 1000 characters.");
      return;
    }

    if (
      recipientType === "individual" &&
      selectedUserIds.length !== 1
    ) {
      setError("Please select one user.");
      return;
    }

    if (
      recipientType === "multiple" &&
      selectedUserIds.length === 0
    ) {
      setError("Please select at least one user.");
      return;
    }

    if (
      recipientType === "multiple" &&
      selectedUserIds.length > 500
    ) {
      setError("You can select a maximum of 500 users.");
      return;
    }

    const payload = {
      title: cleanTitle,
      message: cleanMessage,
      recipient: recipientType,
    };

    if (recipientType === "individual") {
      payload.userId = selectedUserIds[0];
    }

    if (recipientType === "multiple") {
      payload.userIds = selectedUserIds;
    }

    try {
      setSending(true);

      const response = await api.post(
        "/admin/notifications/announcement",
        payload
      );

      setSuccess(
        response.data.message || "Announcement sent successfully!"
      );

      setTitle("");
      setMessage("");
      setSelectedUserIds([]);

      setHistoryPage(1);
      await loadHistory(1);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to send announcement. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  // DELETE HISTORY RECORD

  const handleDelete = async (notificationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this announcement history record?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(notificationId);
      setError("");
      setSuccess("");

      await api.delete(
        `/admin/notifications/${notificationId}`
      );

      setSuccess("History record deleted successfully.");

      await loadHistory(historyPage);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete this history record."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // USER PAGINATION

  const changeUserPage = (nextPage) => {
    if (nextPage < 1) return;

    if (
      userPagination?.totalPages &&
      nextPage > userPagination.totalPages
    ) {
      return;
    }

    setUserPage(nextPage);
    loadUsers(nextPage, userSearch);
  };

  // HISTORY PAGINATION

  const changeHistoryPage = (nextPage) => {
    if (nextPage < 1) return;

    if (
      historyPagination?.totalPages &&
      nextPage > historyPagination.totalPages
    ) {
      return;
    }

    setHistoryPage(nextPage);
    loadHistory(nextPage);
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const recipientLabel =
    recipientType === "all"
      ? "All registered users"
      : recipientType === "individual"
      ? "One selected user"
      : "Selected users";

  return (
    <div className="admin-messages-page">
      {/* PAGE HEADER */}

      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">COMMUNICATION CENTER</p>
          <h1>Messages</h1>
          <p className="admin-subtitle">
            Send announcements and communicate with platform users.
          </p>
        </div>

        <button
          className="admin-refresh-btn"
          onClick={() => loadHistory(historyPage)}
          disabled={historyLoading}
        >
          <RefreshCw
            size={16}
            className={historyLoading ? "admin-message-spin" : ""}
          />
          Refresh History
        </button>
      </div>

      {/* ALERTS */}

      {error && (
        <div className="admin-message-alert admin-message-error">
          <AlertCircle size={18} />
          <span>{error}</span>

          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {success && (
        <div className="admin-message-alert admin-message-success">
          <CheckCircle2 size={18} />
          <span>{success}</span>

          <button onClick={() => setSuccess("")}>×</button>
        </div>
      )}

      {/* COMPOSE SECTION */}

      <section className="admin-panel admin-message-compose">
        <div className="admin-panel-heading">
          <div>
            <h2>
              <Send size={18} />
              Compose Announcement
            </h2>
            <p>Create and send a message to your users.</p>
          </div>
        </div>

        <form onSubmit={handleSend}>
          {/* RECIPIENT TYPE */}

          <div className="admin-message-field">
            <label>Choose Recipients</label>

            <div className="admin-recipient-options">
              <button
                type="button"
                className={`admin-recipient-option ${
                  recipientType === "individual" ? "selected" : ""
                }`}
                onClick={() => handleRecipientChange("individual")}
              >
                <UserRound size={19} />
                <span>
                  <strong>Individual</strong>
                  <small>Send to one user</small>
                </span>
              </button>

              <button
                type="button"
                className={`admin-recipient-option ${
                  recipientType === "multiple" ? "selected" : ""
                }`}
                onClick={() => handleRecipientChange("multiple")}
              >
                <Users size={19} />
                <span>
                  <strong>Multiple</strong>
                  <small>Select specific users</small>
                </span>
              </button>

              <button
                type="button"
                className={`admin-recipient-option ${
                  recipientType === "all" ? "selected" : ""
                }`}
                onClick={() => handleRecipientChange("all")}
              >
                <Mail size={19} />
                <span>
                  <strong>All Users</strong>
                  <small>Send to everyone</small>
                </span>
              </button>
            </div>
          </div>

          {/* USER SELECTION */}

          {recipientType !== "all" && (
            <div className="admin-message-field">
              <div className="admin-message-label-row">
                <label>
                  {recipientType === "individual"
                    ? "Select a User"
                    : "Select Users"}
                </label>

                <span>
                  {selectedUserIds.length} selected
                </span>
              </div>

              <div className="admin-search admin-message-user-search">
                <Search size={17} />

                <input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search users by name or email..."
                />
              </div>

              <div className="admin-message-user-list">
                {usersLoading ? (
                  <div className="admin-message-loading">
                    <div className="admin-spinner" />
                    <span>Loading users...</span>
                  </div>
                ) : users.length ? (
                  users.map((user) => {
                    const selected = selectedUserIds.includes(user._id);

                    return (
                      <button
                        type="button"
                        key={user._id}
                        className={`admin-message-user ${
                          selected ? "selected" : ""
                        }`}
                        onClick={() => toggleUser(user._id)}
                      >
                        <div className="admin-avatar">
                          {user.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                        <div className="admin-message-user-info">
                          <strong>{user.name || "Unknown user"}</strong>
                          <span>{user.email}</span>
                        </div>

                        <span
                          className={`admin-message-select-indicator ${
                            selected ? "checked" : ""
                          }`}
                        >
                          {selected && <CheckCircle2 size={17} />}
                        </span>
                      </button>
                    );
                  })
                ) : (
                  <div className="admin-message-empty">
                    No users found.
                  </div>
                )}
              </div>

              {userPagination?.totalPages > 1 && (
                <div className="admin-message-pagination">
                  <span>
                    Page {userPagination.currentPage || userPage} of{" "}
                    {userPagination.totalPages}
                  </span>

                  <div>
                    <button
                      type="button"
                      disabled={userPage <= 1}
                      onClick={() => changeUserPage(userPage - 1)}
                    >
                      <ChevronLeft size={17} />
                    </button>

                    <button
                      type="button"
                      disabled={
                        userPage >= userPagination.totalPages
                      }
                      onClick={() => changeUserPage(userPage + 1)}
                    >
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ALL USERS NOTICE */}

          {recipientType === "all" && (
            <div className="admin-message-all-notice">
              <Users size={20} />

              <div>
                <strong>All registered users</strong>
                <span>
                  This announcement will be sent to all eligible normal
                  user accounts.
                </span>
              </div>
            </div>
          )}

          {/* TITLE */}

          <div className="admin-message-field">
            <div className="admin-message-label-row">
              <label htmlFor="announcement-title">
                Announcement Title
              </label>

              <span>{title.length}/120</span>
            </div>

            <input
              id="announcement-title"
              className="admin-message-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter announcement title..."
              maxLength={120}
            />
          </div>

          {/* MESSAGE */}

          <div className="admin-message-field">
            <div className="admin-message-label-row">
              <label htmlFor="announcement-message">
                Message
              </label>

              <span>{message.length}/1000</span>
            </div>

            <textarea
              id="announcement-message"
              className="admin-message-textarea"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your announcement here..."
              rows={6}
              maxLength={1000}
            />
          </div>

          {/* SEND BUTTON */}

          <div className="admin-message-send-row">
            <span className="admin-message-recipient-summary">
              <Users size={16} />
              {recipientType === "all"
                ? "Sending to all users"
                : `${selectedUserIds.length} user(s) selected`}
            </span>

            <button
              type="submit"
              className="admin-message-send-btn"
              disabled={sending}
            >
              {sending ? (
                <>
                  <RefreshCw
                    size={17}
                    className="admin-message-spin"
                  />
                  Sending...
                </>
              ) : (
                <>
                  <Send size={17} />
                  Send Announcement
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* ANNOUNCEMENT HISTORY */}

      <section className="admin-panel admin-message-history">
        <div className="admin-panel-heading">
          <div>
            <h2>
              <Clock size={18} />
              Announcement History
            </h2>
            <p>Previously sent announcements and their recipients.</p>
          </div>

          <span className="admin-message-history-count">
            {historyPagination?.totalNotifications ??
              historyPagination?.total ??
              history.length}{" "}
            records
          </span>
        </div>

        {historyLoading ? (
          <div className="admin-message-loading">
            <div className="admin-spinner" />
            <span>Loading announcement history...</span>
          </div>
        ) : history.length ? (
          <>
            <div className="admin-message-history-list">
              {history.map((item) => (
                <article
                  className="admin-message-history-card"
                  key={item._id}
                >
                  <div className="admin-message-history-top">
                    <div className="admin-message-history-icon">
                      <MessageSquare size={19} />
                    </div>

                    <div className="admin-message-history-content">
                      <h3>{item.title || "Announcement"}</h3>

                      <p>{item.message || "No message content."}</p>
                    </div>

                    <button
                      className="admin-icon-btn admin-message-delete"
                      title="Delete history record"
                      disabled={deletingId === item._id}
                      onClick={() => handleDelete(item._id)}
                    >
                      {deletingId === item._id ? (
                        <RefreshCw
                          size={17}
                          className="admin-message-spin"
                        />
                      ) : (
                        <Trash2 size={17} />
                      )}
                    </button>
                  </div>

                  <div className="admin-message-history-meta">
                    <span>
                      <UserRound size={14} />
                      {item.user?.name || "Unknown user"}
                    </span>

                    <span>
                      <Mail size={14} />
                      {item.user?.email || "Email unavailable"}
                    </span>

                    <span>
                      <Clock size={14} />
                      {formatDate(item.createdAt)}
                    </span>

                    <span className="admin-message-history-badge">
                      {item.metadata?.recipientType || "announcement"}
                    </span>
                  </div>
                </article>
              ))}
            </div>

            {historyPagination?.totalPages > 1 && (
              <div className="admin-message-pagination">
                <span>
                  Page {historyPagination.currentPage || historyPage} of{" "}
                  {historyPagination.totalPages}
                </span>

                <div>
                  <button
                    disabled={historyPage <= 1}
                    onClick={() => changeHistoryPage(historyPage - 1)}
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <button
                    disabled={
                      historyPage >= historyPagination.totalPages
                    }
                    onClick={() => changeHistoryPage(historyPage + 1)}
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="admin-message-empty-history">
            <div>
              <MessageSquare size={27} />
            </div>

            <h3>No announcements yet</h3>

            <p>
              Your sent announcements will appear here with recipient
              information.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminMessages;
