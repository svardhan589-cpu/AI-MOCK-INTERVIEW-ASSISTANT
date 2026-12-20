
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  ChartNoAxesCombined,
  LogOut,
  Search,
  RefreshCw,
  Menu,
  X,
  ShieldCheck,
  UserRound,
  CalendarDays,
  Eye,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  Activity,
  ArrowUpRight,
  Award,
  MessageSquare,
  TrendingUp,
  Lightbulb,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import api from "./services/api";
import AdminMessages from "./AdminMessages";
import AdminFeedback from "./AdminFeedback";
import "./Admin.css";

const AdminDashboard = () => {
  const [activePage, setActivePage] = useState("overview");
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/dashboard");
      setDashboard(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async (currentPage = 1, keyword = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/users", {
        params: {
          page: currentPage,
          limit: 10,
          search: keyword,
        },
      });

      setUsers(response.data.users || []);
      setPagination(response.data.pagination || null);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  };

  const loadInterviews = async (currentPage = 1, keyword = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/interviews", {
        params: {
          page: currentPage,
          limit: 10,
          search: keyword,
        },
      });

      setInterviews(response.data.interviews || []);
      setPagination(response.data.pagination || null);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load interviews.");
    } finally {
      setLoading(false);
    }
  };

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/analytics");
      setAnalytics(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load analytics.");
    } finally {
      setLoading(false);
    }
  };

  const loadPage = (pageName) => {
    setActivePage(pageName);
    setSearch("");
    setPage(1);
    setSelectedItem(null);
    setMobileMenu(false);

    if (pageName === "overview") loadDashboard();
    if (pageName === "users") loadUsers(1, "");
    if (pageName === "interviews") loadInterviews(1, "");
    if (pageName === "analytics") loadAnalytics();
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);

    if (activePage === "users") loadUsers(1, value);
    if (activePage === "interviews") loadInterviews(1, value);
  };

  const changePage = (nextPage) => {
    if (nextPage < 1) return;
    if (pagination?.totalPages && nextPage > pagination.totalPages) return;

    setPage(nextPage);

    if (activePage === "users") loadUsers(nextPage, search);
    if (activePage === "interviews") loadInterviews(nextPage, search);
  };

  const openUserDetails = async (userId) => {
    try {
      setLoading(true);
      const response = await api.get(`/admin/users/${userId}`);

      setSelectedItem({
        type: "user",
        data: response.data,
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load user details.");
    } finally {
      setLoading(false);
    }
  };

  const openInterviewDetails = async (interviewId) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/admin/interviews/${interviewId}`);

      setSelectedItem({
        type: "interview",
        data: response.data.interview,
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load interview details."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  const statistics = dashboard?.statistics;

  // SIDEBAR MENU ITEMS
  const menuItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "users", label: "Users", icon: Users },
    { id: "interviews", label: "Interviews", icon: ClipboardList },
    { id: "analytics", label: "Analytics", icon: ChartNoAxesCombined },
    { id: "messages", label: "Messages", icon: MessageSquare },
    { id: "feedback", label: "Feedback", icon: Lightbulb },
  ];

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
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

  const formatList = (value) => {
    if (Array.isArray(value)) {
      return value.length ? value.join(", ") : "";
    }

    if (typeof value === "string") {
      return value.trim();
    }

    return "";
  };

  const renderOverview = () => (
    <>
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">CONTROL CENTER</p>
          <h1>Dashboard Overview</h1>
          <p className="admin-subtitle">
            Monitor your InterviewAI platform at a glance.
          </p>
        </div>

        <button className="admin-refresh-btn" onClick={loadDashboard}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="admin-stat-grid">
        <StatCard
          label="Total Users"
          value={statistics?.totalUsers ?? "—"}
          icon={Users}
          color="violet"
        />

        <StatCard
          label="Total Interviews"
          value={statistics?.totalInterviews ?? "—"}
          icon={ClipboardList}
          color="blue"
        />

        <StatCard
          label="Completed Interviews"
          value={statistics?.completedInterviews ?? "—"}
          icon={CheckCircle2}
          color="green"
        />

        <StatCard
          label="Average Score"
          value={statistics ? `${statistics.averageScore}/100` : "—"}
          icon={Activity}
          color="orange"
        />
      </div>

      <div className="admin-secondary-stats">
        <div className="admin-mini-stat">
          <span>Evaluated Interviews</span>
          <strong>{statistics?.evaluatedInterviews ?? "—"}</strong>
        </div>

        <div className="admin-mini-stat">
          <span>Pending Evaluation</span>
          <strong>{statistics?.pendingInterviews ?? "—"}</strong>
        </div>
      </div>

      <div className="admin-content-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Recent Users</h2>
              <p>Latest registered accounts</p>
            </div>

            <button
              className="admin-text-btn"
              onClick={() => loadPage("users")}
            >
              View all <ArrowUpRight size={15} />
            </button>
          </div>

          {dashboard?.recentUsers?.length ? (
            <div className="admin-recent-list">
              {dashboard.recentUsers.map((user) => (
                <div className="admin-recent-item" key={user._id}>
                  <div className="admin-avatar">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>

                  <div className="admin-recent-info">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>

                  <span className="admin-date">
                    {formatDate(user.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState message="No users found yet." />
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Recent Interviews</h2>
              <p>Latest interview activity</p>
            </div>

            <button
              className="admin-text-btn"
              onClick={() => loadPage("interviews")}
            >
              View all <ArrowUpRight size={15} />
            </button>
          </div>

          {dashboard?.recentInterviews?.length ? (
            <div className="admin-recent-list">
              {dashboard.recentInterviews.map((interview) => (
                <div className="admin-recent-item" key={interview._id}>
                  <div className="admin-avatar admin-avatar-blue">
                    <ClipboardList size={17} />
                  </div>

                  <div className="admin-recent-info">
                    <strong>{interview.jobRole || "Interview"}</strong>
                    <span>{interview.user?.name || "Unknown user"}</span>
                  </div>

                  <span
                    className={`admin-status ${
                      interview.evaluated
                        ? "status-complete"
                        : "status-pending"
                    }`}
                  >
                    {interview.evaluated ? "Evaluated" : "Pending"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState message="No interviews found yet." />
          )}
        </section>
      </div>
    </>
  );

  const renderUsers = () => (
    <>
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">ACCOUNT MANAGEMENT</p>
          <h1>Users</h1>
          <p className="admin-subtitle">
            View registered users and their activity.
          </p>
        </div>
      </div>

      <section className="admin-panel">
        <div className="admin-toolbar">
          <div className="admin-search">
            <Search size={17} />

            <input
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search by name or email..."
            />
          </div>

          <span className="admin-result-count">
            {pagination?.totalUsers ?? users.length} users
          </span>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>
                    <div className="admin-table-user">
                      <div className="admin-avatar">
                        {user.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>

                      <strong>{user.name}</strong>
                    </div>
                  </td>

                  <td>{user.email}</td>

                  <td>
                    <span className="admin-role">
                      {user.role || "user"}
                    </span>
                  </td>

                  <td>{formatDate(user.createdAt)}</td>

                  <td>
                    <button
                      className="admin-icon-btn"
                      title="View user"
                      onClick={() => openUserDetails(user._id)}
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!users.length && !loading && (
            <EmptyState message="No matching users found." />
          )}
        </div>

        <Pagination
          page={page}
          pagination={pagination}
          onChange={changePage}
        />
      </section>
    </>
  );

  const renderInterviews = () => (
    <>
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">INTERVIEW MONITORING</p>
          <h1>Interviews</h1>
          <p className="admin-subtitle">
            Review interview sessions across the platform.
          </p>
        </div>
      </div>

      <section className="admin-panel">
        <div className="admin-toolbar">
          <div className="admin-search">
            <Search size={17} />

            <input
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search by job role..."
            />
          </div>

          <span className="admin-result-count">
            {pagination?.totalInterviews ?? interviews.length} interviews
          </span>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Job Role</th>
                <th>Type</th>
                <th>Score</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {interviews.map((interview) => (
                <tr key={interview._id}>
                  <td>
                    <strong>{interview.user?.name || "Unknown"}</strong>

                    <span className="admin-table-subtext">
                      {interview.user?.email || ""}
                    </span>
                  </td>

                  <td>{interview.jobRole || "—"}</td>

                  <td>{interview.interviewType || "—"}</td>

                  <td>
                    {interview.evaluated
                      ? `${interview.totalScore ?? 0}/100`
                      : "—"}
                  </td>

                  <td>
                    <span
                      className={`admin-status ${
                        interview.evaluated
                          ? "status-complete"
                          : "status-pending"
                      }`}
                    >
                      {interview.evaluated ? "Evaluated" : "Pending"}
                    </span>
                  </td>

                  <td>
                    <button
                      className="admin-icon-btn"
                      title="View interview"
                      onClick={() => openInterviewDetails(interview._id)}
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!interviews.length && !loading && (
            <EmptyState message="No matching interviews found." />
          )}
        </div>

        <Pagination
          page={page}
          pagination={pagination}
          onChange={changePage}
        />
      </section>
    </>
  );

  const renderAnalytics = () => {
    const chartData = (analytics?.interviewTypeStatistics || []).map(
      (item) => ({
        type: item._id || "Other",
        count: item.count,
      })
    );

    return (
      <>
        <div className="admin-page-heading">
          <div>
            <p className="admin-eyebrow">PLATFORM INSIGHTS</p>
            <h1>Analytics</h1>
            <p className="admin-subtitle">
              Understand platform usage and interview performance.
            </p>
          </div>

          <button className="admin-refresh-btn" onClick={loadAnalytics}>
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="admin-stat-grid">
          <StatCard
            label="Total Users"
            value={analytics?.overview?.totalUsers ?? "—"}
            icon={Users}
            color="violet"
          />

          <StatCard
            label="Total Interviews"
            value={analytics?.overview?.totalInterviews ?? "—"}
            icon={ClipboardList}
            color="blue"
          />

          <StatCard
            label="Completion Rate"
            value={
              analytics
                ? `${analytics.overview.completionRate}%`
                : "—"
            }
            icon={CheckCircle2}
            color="green"
          />

          <StatCard
            label="Average Score"
            value={
              analytics
                ? `${analytics.performance.averageScore}/100`
                : "—"
            }
            icon={Activity}
            color="orange"
          />
        </div>

        <div className="admin-content-grid">
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Interview Types</h2>
                <p>Distribution by interview category</p>
              </div>
            </div>

            {chartData.length ? (
              <div className="admin-chart">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#283044"
                    />

                    <XAxis dataKey="type" stroke="#929bb0" />

                    <YAxis allowDecimals={false} stroke="#929bb0" />

                    <Tooltip
                      contentStyle={{
                        background: "#171d2b",
                        border: "1px solid #30394d",
                        borderRadius: "10px",
                        color: "#fff",
                      }}
                    />

                    <Bar
                      dataKey="count"
                      fill="#8b7cff"
                      radius={[7, 7, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState message="No interview type data available." />
            )}
          </section>

          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Performance Summary</h2>
                <p>Evaluated interview scores</p>
              </div>
            </div>

            <div className="admin-performance-list">
              <div>
                <span>Average score</span>
                <strong>
                  {analytics?.performance?.averageScore ?? "—"}
                </strong>
              </div>

              <div>
                <span>Highest score</span>
                <strong>
                  {analytics?.performance?.highestScore ?? "—"}
                </strong>
              </div>

              <div>
                <span>Lowest score</span>
                <strong>
                  {analytics?.performance?.lowestScore ?? "—"}
                </strong>
              </div>

              <div>
                <span>Pending evaluations</span>
                <strong>
                  {analytics?.overview?.pendingInterviews ?? "—"}
                </strong>
              </div>
            </div>
          </section>
        </div>
      </>
    );
  };

  // USER AND INTERVIEW DETAILS MODAL

  const renderDetails = () => {
    if (!selectedItem) return null;

    if (selectedItem.type === "user") {
      const { user, statistics: userStats } = selectedItem.data;

      return (
        <div
          className="admin-modal-backdrop"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="admin-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-heading">
              <div>
                <p className="admin-eyebrow">USER INFORMATION</p>
                <h2>User Details</h2>
              </div>

              <button
                className="admin-icon-btn"
                onClick={() => setSelectedItem(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="admin-detail-profile">
              <div className="admin-large-avatar">
                {user.name?.charAt(0)?.toUpperCase() || "U"}
              </div>

              <div>
                <h3>{user.name}</h3>
                <p>{user.email}</p>
              </div>
            </div>

            <div className="admin-detail-grid">
              <Detail label="Role" value={user.role || "user"} />

              <Detail
                label="Joined"
                value={formatDate(user.createdAt)}
              />

              <Detail
                label="Total Interviews"
                value={userStats?.totalInterviews ?? 0}
              />

              <Detail
                label="Completed Interviews"
                value={userStats?.completedInterviews ?? 0}
              />
            </div>
          </div>
        </div>
      );
    }

    const interview = selectedItem.data;

    const techStack = formatList(
      interview.techStack || interview.preferences?.techStack
    );

    const overallStrengths = formatList(interview.strengths);
    const overallImprovements = formatList(interview.improvements);

    return (
      <div
        className="admin-modal-backdrop"
        onClick={() => setSelectedItem(null)}
      >
        <div
          className="admin-modal"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="admin-modal-heading">
            <div>
              <p className="admin-eyebrow">INTERVIEW INFORMATION</p>
              <h2>Interview Details</h2>
            </div>

            <button
              className="admin-icon-btn"
              title="Close"
              onClick={() => setSelectedItem(null)}
            >
              <X size={20} />
            </button>
          </div>

          <div className="admin-detail-profile">
            <div className="admin-large-avatar">
              {interview.user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div>
              <h3>{interview.user?.name || "Unknown Candidate"}</h3>
              <p>{interview.user?.email || "No email available"}</p>
            </div>
          </div>

          <div className="admin-panel-heading">
            <div>
              <h2>Interview Overview</h2>
              <p>Session information and configuration</p>
            </div>
          </div>

          <div className="admin-detail-grid">
            <Detail label="Job Role" value={interview.jobRole || "—"} />

            <Detail
              label="Interview Type"
              value={interview.interviewType || "—"}
            />

            <Detail
              label="Experience Level"
              value={
                interview.experienceLevel ||
                interview.preferences?.experienceLevel ||
                "—"
              }
            />

            <Detail
              label="Difficulty"
              value={
                interview.difficulty ||
                interview.preferences?.difficulty ||
                "—"
              }
            />

            <Detail label="Technology Stack" value={techStack || "—"} />

            <Detail
              label="Total Questions"
              value={interview.questions?.length ?? 0}
            />

            <Detail
              label="Created Date"
              value={formatDateTime(interview.createdAt)}
            />

            <Detail
              label="Completion Status"
              value={interview.completed ? "Completed" : "In Progress"}
            />

            <Detail
              label="Evaluation Status"
              value={interview.evaluated ? "Evaluated" : "Pending"}
            />

            <Detail
              label="Evaluated Date"
              value={formatDateTime(interview.evaluatedAt)}
            />
          </div>

          <div className="admin-question-list">
            <div className="admin-panel-heading">
              <div>
                <h2>
                  <Award
                    size={17}
                    style={{
                      display: "inline",
                      verticalAlign: "middle",
                      marginRight: "7px",
                    }}
                  />
                  Overall Performance
                </h2>
                <p>Final interview evaluation</p>
              </div>
            </div>

            <div className="admin-detail-grid">
              <Detail
                label="Total Score"
                value={
                  interview.evaluated
                    ? `${interview.totalScore ?? 0}/100`
                    : "Not evaluated"
                }
              />

              <Detail
                label="Evaluation"
                value={interview.evaluated ? "Completed" : "Pending"}
              />

              <Detail
                label="Questions Answered"
                value={
                  interview.questions?.filter(
                    (question) =>
                      question.answer &&
                      question.answer.trim().length > 0
                  ).length ?? 0
                }
              />

              <Detail
                label="Questions Evaluated"
                value={
                  interview.questions?.filter(
                    (question) =>
                      question.score !== undefined &&
                      question.score !== null
                  ).length ?? 0
                }
              />
            </div>

            {interview.overallFeedback && (
              <div className="admin-question-card">
                <strong>
                  <MessageSquare
                    size={15}
                    style={{
                      display: "inline",
                      verticalAlign: "middle",
                      marginRight: "7px",
                    }}
                  />
                  Overall AI Feedback
                </strong>

                <p>{interview.overallFeedback}</p>
              </div>
            )}

            {overallStrengths && (
              <div className="admin-question-card">
                <strong>
                  <CheckCircle2
                    size={15}
                    style={{
                      display: "inline",
                      verticalAlign: "middle",
                      marginRight: "7px",
                    }}
                  />
                  Overall Strengths
                </strong>

                <span>{overallStrengths}</span>
              </div>
            )}

            {overallImprovements && (
              <div className="admin-question-card">
                <strong>
                  <TrendingUp
                    size={15}
                    style={{
                      display: "inline",
                      verticalAlign: "middle",
                      marginRight: "7px",
                    }}
                  />
                  Areas for Improvement
                </strong>

                <span>{overallImprovements}</span>
              </div>
            )}

            {!interview.evaluated && (
              <div className="admin-question-card">
                <strong>Evaluation Pending</strong>
                <span>
                  Overall AI feedback will be available after the interview
                  evaluation is completed.
                </span>
              </div>
            )}
          </div>

          <div className="admin-question-list">
            <div className="admin-panel-heading">
              <div>
                <h2>
                  <ClipboardList
                    size={17}
                    style={{
                      display: "inline",
                      verticalAlign: "middle",
                      marginRight: "7px",
                    }}
                  />
                  Interview Questions & Answers
                </h2>

                <p>
                  Individual responses and AI evaluation for each question
                </p>
              </div>
            </div>

            {interview.questions?.length > 0 ? (
              interview.questions.map((question, index) => {
                const questionStrengths = formatList(question.strengths);
                const questionImprovements = formatList(
                  question.improvements
                );

                const hasScore =
                  question.score !== undefined &&
                  question.score !== null;

                return (
                  <div
                    className="admin-question-card"
                    key={question._id || index}
                  >
                    <strong>Question {index + 1}</strong>

                    <p>{question.question || "Question unavailable."}</p>

                    <span>
                      <b>Candidate Answer:</b>{" "}
                      {question.answer?.trim() || "Not answered"}
                    </span>

                    {hasScore && (
                      <span>
                        <b>Individual Score:</b> {question.score}/10
                      </span>
                    )}

                    {question.feedback && (
                      <span>
                        <b>AI Feedback:</b> {question.feedback}
                      </span>
                    )}

                    {questionStrengths && (
                      <span>
                        <b>Strengths:</b> {questionStrengths}
                      </span>
                    )}

                    {questionImprovements && (
                      <span>
                        <b>Improvements:</b> {questionImprovements}
                      </span>
                    )}

                    {!question.feedback && !hasScore && (
                      <span>
                        <b>Evaluation:</b> Pending
                      </span>
                    )}
                  </div>
                );
              })
            ) : (
              <EmptyState message="No interview questions available." />
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="admin-layout">
      {/* SIDEBAR */}

      <aside
        className={`admin-sidebar ${
          mobileMenu ? "admin-sidebar-open" : ""
        }`}
      >
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <ShieldCheck size={23} />
          </div>

          <div>
            <strong>InterviewAI</strong>
            <span>ADMIN CONSOLE</span>
          </div>

          <button
            className="admin-mobile-close"
            onClick={() => setMobileMenu(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-sidebar-label">WORKSPACE</div>

        <nav className="admin-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`admin-nav-item ${
                  activePage === item.id ? "active" : ""
                }`}
                onClick={() => loadPage(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-admin-profile">
            <div className="admin-avatar admin-avatar-admin">
              <ShieldCheck size={17} />
            </div>

            <div>
              <strong>Administrator</strong>
              <span>Platform access</span>
            </div>
          </div>

          <button className="admin-logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      {/* MOBILE OVERLAY */}

      {mobileMenu && (
        <div
          className="admin-mobile-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* MAIN CONTENT */}

      <main className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-menu-toggle"
            onClick={() => setMobileMenu(true)}
          >
            <Menu size={21} />
          </button>

          <div className="admin-breadcrumb">
            <span>InterviewAI</span>
            <span>/</span>

            <strong>
              {menuItems.find((item) => item.id === activePage)?.label}
            </strong>
          </div>

          <div className="admin-topbar-right">
            <span className="admin-online-dot" />
            <span>Admin session</span>
          </div>
        </header>

        <div className="admin-page-content">
          {activePage === "messages" ? (
            <AdminMessages />
          ) : activePage === "feedback" ? (
            <AdminFeedback />
          ) : loading ? (
            <div className="admin-loading">
              <div className="admin-spinner" />
              <p>Loading admin data...</p>
            </div>
          ) : (
            <>
              {activePage === "overview" && renderOverview()}
              {activePage === "users" && renderUsers()}
              {activePage === "interviews" && renderInterviews()}
              {activePage === "analytics" && renderAnalytics()}
            </>
          )}
        </div>
      </main>

      {/* DETAILS MODAL */}

      {renderDetails()}
    </div>
  );
};

// STATISTICS CARD

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="admin-stat-card">
    <div className={`admin-stat-icon ${color}`}>
      <Icon size={21} />
    </div>

    <div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  </div>
);

// EMPTY STATE

const EmptyState = ({ message }) => (
  <div className="admin-empty">
    <ClipboardList size={25} />
    <p>{message}</p>
  </div>
);

// DETAIL ITEM

const Detail = ({ label, value }) => (
  <div className="admin-detail-item">
    <span>{label}</span>
    <strong>{value || "—"}</strong>
  </div>
);

// PAGINATION

const Pagination = ({ page, pagination, onChange }) => {
  if (!pagination || pagination.totalPages <= 1) return null;

  return (
    <div className="admin-pagination">
      <span>
        Page {pagination.currentPage} of {pagination.totalPages}
      </span>

      <div>
        <button
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft size={17} />
        </button>

        <button
          disabled={page >= pagination.totalPages}
          onClick={() => onChange(page + 1)}
        >
          <ChevronRight size={17} />
        </button>
      </div>
    </div>
  );
};

export default AdminDashboard;
