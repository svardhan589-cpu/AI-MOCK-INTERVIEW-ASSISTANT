
import { useEffect, useState } from "react";
import {
  MessageSquare,
  RefreshCw,
  Search,
  Star,
  Clock,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Eye,
  X,
  Filter,
} from "lucide-react";

import api from "./services/api";
import "./AdminFeedback.css";

const CATEGORIES = [
  "General Feedback",
  "Bug Report",
  "Feature Request",
  "UI/UX Suggestion",
];

const STATUSES = ["Pending", "In Progress", "Resolved"];

const AdminFeedback = () => {
  const [feedback, setFeedback] = useState([]);

  const [statistics, setStatistics] = useState({
    total: 0,
    filteredCount: 0,
    averageRating: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [rating, setRating] = useState("");

  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [updatingId, setUpdatingId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  // ==========================================
  // LOAD FEEDBACK
  // ==========================================

  const loadFeedback = async (filterOverrides = {}) => {
    try {
      setLoading(true);
      setError("");

      const params = {
        search: filterOverrides.search ?? search,
        category: filterOverrides.category ?? category,
        status: filterOverrides.status ?? status,
        rating: filterOverrides.rating ?? rating,
      };

      // Remove empty filters before sending to backend.
      Object.keys(params).forEach((key) => {
        if (
          params[key] === "" ||
          params[key] === null ||
          params[key] === undefined
        ) {
          delete params[key];
        }
      });

      const response = await api.get("/feedback", {
        params,
      });

      const data = response.data;

      const feedbackList = data.feedback || [];

      setFeedback(feedbackList);

      setStatistics({
        total: data.total ?? 0,
        filteredCount: data.filteredCount ?? 0,
        averageRating: data.averageRating ?? 0,
        pending: data.pending ?? 0,
        inProgress: data.inProgress ?? 0,
        resolved: data.resolved ?? 0,
      });

      return true;
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load feedback. Please try again."
      );

      return false;
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    loadFeedback({
      search: "",
      category: "",
      status: "",
      rating: "",
    });
  }, []);

  // ==========================================
  // APPLY FILTERS
  // ==========================================

  const handleApplyFilters = async (e) => {
    e.preventDefault();

    setSuccess("");

    await loadFeedback();
  };

  // ==========================================
  // RESET FILTERS
  // ==========================================

  const handleResetFilters = async () => {
    setSearch("");
    setCategory("");
    setStatus("");
    setRating("");

    setSuccess("");

    await loadFeedback({
      search: "",
      category: "",
      status: "",
      rating: "",
    });
  };

  // ==========================================
  // UPDATE FEEDBACK STATUS
  // ==========================================

  const handleStatusChange = async (feedbackId, newStatus) => {
    if (updatingId || deletingId) return;

    try {
      setUpdatingId(feedbackId);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/feedback/${feedbackId}`,
        {
          status: newStatus,
        }
      );

      const updatedFeedback = response.data.feedback;

      // Update modal only after successful API response.
      if (updatedFeedback) {
        setSelectedFeedback((current) =>
          current?._id === feedbackId
            ? updatedFeedback
            : current
        );
      }

      setSuccess(
        response.data.message ||
          "Feedback status updated successfully."
      );

      await loadFeedback();

    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update feedback status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  // ==========================================
  // DELETE FEEDBACK
  // ==========================================

  const handleDelete = async (item) => {
    if (deletingId || updatingId) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete the feedback "${item.subject}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(item._id);
      setError("");
      setSuccess("");

      const response = await api.delete(
        `/feedback/${item._id}`
      );

      setSelectedFeedback((current) =>
        current?._id === item._id ? null : current
      );

      setSuccess(
        response.data.message ||
          "Feedback deleted successfully."
      );

      await loadFeedback();

    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete feedback."
      );
    } finally {
      setDeletingId("");
    }
  };

  // ==========================================
  // DATE FORMATTER
  // ==========================================

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ==========================================
  // STAR RATING
  // ==========================================

  const renderStars = (value) => (
    <span className="feedback-stars" title={`${value}/5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={14}
          fill={index < value ? "currentColor" : "none"}
          className={
            index < value ? "star-filled" : "star-empty"
          }
        />
      ))}

      <span>{value}/5</span>
    </span>
  );

  // ==========================================
  // STATUS CLASS
  // ==========================================

  const getStatusClass = (value) => {
    if (value === "Resolved") {
      return "feedback-status-resolved";
    }

    if (value === "In Progress") {
      return "feedback-status-progress";
    }

    return "feedback-status-pending";
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="admin-feedback-page">

      {/* PAGE HEADER */}

      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">USER EXPERIENCE</p>

          <h1>Feedback Management</h1>

          <p className="admin-subtitle">
            Review user feedback, manage requests, and track resolutions.
          </p>
        </div>

        <button
          className="admin-refresh-btn"
          onClick={() => loadFeedback()}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "feedback-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="admin-message-alert admin-message-error">
          <AlertCircle size={17} />

          <span>{error}</span>

          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {success && (
        <div className="admin-message-alert admin-message-success">
          <CheckCircle2 size={17} />

          <span>{success}</span>

          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="admin-stat-grid feedback-stat-grid">

        <div className="admin-stat-card">
          <div className="admin-stat-icon violet">
            <MessageSquare size={21} />
          </div>

          <div>
            <span>Total Feedback</span>
            <strong>{statistics.total}</strong>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon orange">
            <Star size={21} />
          </div>

          <div>
            <span>Average Rating</span>

            <strong>
              {Number(statistics.averageRating).toFixed(1)}/5
            </strong>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon blue">
            <Clock size={21} />
          </div>

          <div>
            <span>Pending</span>
            <strong>{statistics.pending}</strong>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon green">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Resolved</span>
            <strong>{statistics.resolved}</strong>
          </div>
        </div>

      </div>

      {/* SECONDARY STATISTICS */}

      <div className="feedback-secondary-stats">

        <div>
          <span>In Progress</span>
          <strong>{statistics.inProgress}</strong>
        </div>

        <div>
          <span>Currently Displayed</span>
          <strong>{statistics.filteredCount}</strong>
        </div>

      </div>

      {/* FILTER SECTION */}

      <section className="admin-panel feedback-filter-panel">

        <div className="admin-panel-heading">
          <div>
            <h2>
              <Filter size={17} /> Filters
            </h2>

            <p>
              Find feedback by category, rating, status, or keyword.
            </p>
          </div>
        </div>

        <form
          className="feedback-filter-form"
          onSubmit={handleApplyFilters}
        >

          <div className="admin-search feedback-search">
            <Search size={17} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search subject, message, or user..."
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>

            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All Statuses</option>

            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
          >
            <option value="">All Ratings</option>

            {[5, 4, 3, 2, 1].map((item) => (
              <option key={item} value={item}>
                {item} Stars
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="feedback-filter-btn"
            disabled={loading}
          >
            Apply
          </button>

          <button
            type="button"
            className="feedback-reset-btn"
            onClick={handleResetFilters}
            disabled={loading}
          >
            Reset
          </button>

        </form>

      </section>

      {/* FEEDBACK TABLE */}

      <section className="admin-panel feedback-list-panel">

        <div className="admin-panel-heading">
          <div>
            <h2>Submitted Feedback</h2>

            <p>
              Manage feedback submitted by platform users.
            </p>
          </div>

          <span className="admin-message-history-count">
            {statistics.filteredCount} Records
          </span>
        </div>

        {loading ? (

          <div className="admin-message-loading">
            <div className="admin-spinner" />
            Loading feedback...
          </div>

        ) : feedback.length === 0 ? (

          <div className="admin-message-empty-history">
            <div>
              <MessageSquare size={25} />
            </div>

            <h3>No Feedback Found</h3>

            <p>
              There are no feedback records matching your filters.
              New user submissions will appear here.
            </p>
          </div>

        ) : (

          <div className="admin-table-wrap">

            <table className="admin-table feedback-table">

              <thead>
                <tr>
                  <th>User</th>
                  <th>Subject</th>
                  <th>Category</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {feedback.map((item) => (

                  <tr key={item._id}>

                    <td>
                      <div className="admin-table-user">

                        <div className="admin-avatar">
                          {item.user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                        <div>
                          <strong>
                            {item.user?.name || "Unknown User"}
                          </strong>

                          <span className="admin-table-subtext">
                            {item.user?.email || ""}
                          </span>
                        </div>

                      </div>
                    </td>

                    <td>
                      <strong>{item.subject}</strong>
                    </td>

                    <td>
                      <span className="feedback-category">
                        {item.category}
                      </span>
                    </td>

                    <td>
                      {renderStars(item.rating)}
                    </td>

                    <td>
                      <span
                        className={`feedback-status ${getStatusClass(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      {formatDate(item.createdAt)}
                    </td>

                    <td>
                      <div className="feedback-actions">

                        <button
                          className="admin-icon-btn"
                          title="View feedback"
                          onClick={() => setSelectedFeedback(item)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          className="admin-icon-btn feedback-delete-btn"
                          title="Delete feedback"
                          disabled={!!deletingId || !!updatingId}
                          onClick={() => handleDelete(item)}
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

      {/* FEEDBACK DETAILS MODAL */}

      {selectedFeedback && (

        <div
          className="admin-modal-backdrop"
          onClick={() => {
            if (!updatingId && !deletingId) {
              setSelectedFeedback(null);
            }
          }}
        >

          <div
            className="admin-modal feedback-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}

            <div className="admin-modal-heading">

              <div>
                <p className="admin-eyebrow">
                  USER SUBMISSION
                </p>

                <h2>Feedback Details</h2>
              </div>

              <button
                className="admin-icon-btn"
                disabled={!!updatingId || !!deletingId}
                onClick={() => setSelectedFeedback(null)}
              >
                <X size={19} />
              </button>

            </div>

            {/* USER PROFILE */}

            <div className="admin-detail-profile">

              <div className="admin-large-avatar">
                {selectedFeedback.user?.name
                  ?.charAt(0)
                  ?.toUpperCase() || "U"}
              </div>

              <div>
                <h3>
                  {selectedFeedback.user?.name || "Unknown User"}
                </h3>

                <p>
                  {selectedFeedback.user?.email || "No email available"}
                </p>
              </div>

            </div>

            {/* FEEDBACK INFORMATION */}

            <div className="admin-detail-grid">

              <div className="admin-detail-item">
                <span>Category</span>
                <strong>{selectedFeedback.category}</strong>
              </div>

              <div className="admin-detail-item">
                <span>Rating</span>
                <strong>{selectedFeedback.rating}/5</strong>
              </div>

              <div className="admin-detail-item">
                <span>Submitted</span>
                <strong>
                  {formatDate(selectedFeedback.createdAt)}
                </strong>
              </div>

              <div className="admin-detail-item">
                <span>Current Status</span>
                <strong>{selectedFeedback.status}</strong>
              </div>

            </div>

            {/* SUBJECT AND MESSAGE */}

            <div className="feedback-detail-content">

              <span>Subject</span>

              <h3>{selectedFeedback.subject}</h3>

              <span>Message</span>

              <p>{selectedFeedback.message}</p>

            </div>

            {/* STATUS UPDATE */}

            <div className="feedback-status-editor">

              <label htmlFor="feedback-status-select">
                Update Feedback Status
              </label>

              <select
                id="feedback-status-select"
                value={selectedFeedback.status}
                disabled={
                  !!updatingId || !!deletingId
                }
                onChange={(e) =>
                  handleStatusChange(
                    selectedFeedback._id,
                    e.target.value
                  )
                }
              >

                {STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}

              </select>

              {updatingId === selectedFeedback._id && (
                <span>Updating...</span>
              )}

            </div>

            {/* MODAL FOOTER */}

            <div className="feedback-modal-footer">

              <button
                className="feedback-modal-delete"
                disabled={!!deletingId || !!updatingId}
                onClick={() => handleDelete(selectedFeedback)}
              >

                <Trash2 size={16} />

                {deletingId === selectedFeedback._id
                  ? "Deleting..."
                  : "Delete Feedback"}

              </button>

              <button
                className="feedback-modal-close"
                disabled={!!updatingId || !!deletingId}
                onClick={() => setSelectedFeedback(null)}
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
};

export default AdminFeedback;
