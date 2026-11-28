import { useState, type FormEvent } from "react";
import {
  LayoutDashboard,
  Workflow as WorkflowIcon,
  LayoutTemplate,
  History,
  BarChart3,
  Users,
  Settings,
  HelpCircle,
  Bell,
  Plus,
  Search,
  CheckCircle2,
  Zap,
  FileEdit,
  ArrowRight,
  X,
  Mail,
  UserPlus,
  ClipboardCheck,
  PieChart,
  Play,
  Trash2,
  Sparkles,
  ShieldCheck,
  Clock,
  LogOut,
  Sun,
  Moon,
  Terminal,
  Loader2,
  ChevronRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import "./Dashboard.css";

type Workflow = {
  id: number;
  name: string;
  status: "Active" | "Draft";
  runs: number;
  trigger: string;
  condition: string;
  action: string;
  lastRun?: string;
};

type ExecutionLog = {
  id: string;
  workflowName: string;
  trigger: string;
  condition: string;
  action: string;
  timestamp: string;
  duration: string;
  status: "Success" | "Queued";
  payload: Record<string, unknown>;
};

type TeamMember = {
  id: number;
  name: string;
  email: string;
  role: "Admin" | "Editor" | "Viewer";
  initials: string;
};

type DashboardProps = {
  userName?: string;
  userEmail?: string;
  onLogout?: () => void;
};

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const initialWorkflows: Workflow[] = [
  {
    id: 1,
    name: "Event Registration",
    status: "Active",
    runs: 24,
    trigger: "Form Submission",
    condition: "Always",
    action: "Send Email",
    lastRun: "2 mins ago",
  },
  {
    id: 2,
    name: "Faculty Approval",
    status: "Draft",
    runs: 0,
    trigger: "Manual Trigger",
    condition: "If Status Is Approved",
    action: "Send Notification",
    lastRun: "Never",
  },
  {
    id: 3,
    name: "Team Notification",
    status: "Active",
    runs: 12,
    trigger: "New User",
    condition: "Always",
    action: "Send Email",
    lastRun: "1 hour ago",
  },
];

const initialLogs: ExecutionLog[] = [
  {
    id: "EXEC-9042",
    workflowName: "Event Registration",
    trigger: "Form Submission",
    condition: "Always",
    action: "Send Email",
    timestamp: "Today, 12:44 AM",
    duration: "142 ms",
    status: "Success",
    payload: {
      event: "form.submitted",
      student: "Aarav Sharma",
      email: "aarav.sharma@gla.ac.in",
      conditionEvaluated: true,
      actionDispatched: "SMTP_EMAIL_SENT",
    },
  },
  {
    id: "EXEC-9041",
    workflowName: "Team Notification",
    trigger: "New User",
    condition: "Always",
    action: "Send Email",
    timestamp: "Yesterday, 11:18 PM",
    duration: "168 ms",
    status: "Success",
    payload: {
      event: "user.created",
      memberEmail: "deepika@flowops.io",
      role: "Editor",
      conditionEvaluated: true,
      actionDispatched: "WELCOME_NOTIFICATION_OK",
    },
  },
  {
    id: "EXEC-9040",
    workflowName: "Faculty Approval",
    trigger: "Manual Trigger",
    condition: "If Status Is Approved",
    action: "Send Notification",
    timestamp: "Pending Activation",
    duration: "—",
    status: "Queued",
    payload: {
      event: "manual.trigger",
      status: "DRAFT_MODE",
      message: "Activate workflow to dispatch notifications",
    },
  },
];

const weeklyChartData = [
  { day: "Mon", runs: 14 },
  { day: "Tue", runs: 22 },
  { day: "Wed", runs: 19 },
  { day: "Thu", runs: 31 },
  { day: "Fri", runs: 28 },
  { day: "Sat", runs: 36 },
  { day: "Sun", runs: 42 },
];

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Workflows", icon: WorkflowIcon },
  { name: "Templates", icon: LayoutTemplate },
  { name: "Execution History", icon: History },
  { name: "Analytics", icon: BarChart3 },
  { name: "Team", icon: Users },
  { name: "Settings", icon: Settings },
];

export default function Dashboard({
  userName = "Tanya Upadhyay",
  userEmail = "tanya@flowops.io",
  onLogout,
}: DashboardProps) {
  const userInitials = getInitials(userName);
  const firstName = userName.trim().split(/\s+/)[0].toUpperCase();

  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState("Overview");
  const [workflows, setWorkflows] = useState<Workflow[]>(initialWorkflows);
  const [logs, setLogs] = useState<ExecutionLog[]>(initialLogs);
  const [selectedLog, setSelectedLog] = useState<ExecutionLog | null>(null);

  // Live Test Run Simulator State
  const [simulatingWf, setSimulatingWf] = useState<Workflow | null>(null);
  const [simStep, setSimStep] = useState<number>(0);

  const [members, setMembers] = useState<TeamMember[]>([
    {
      id: 1,
      name: userName,
      email: userEmail,
      role: "Admin",
      initials: userInitials,
    },
  ]);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  const [name, setName] = useState("");
  const [trigger, setTrigger] = useState("Form Submission");
  const [condition, setCondition] = useState("Always");
  const [action, setAction] = useState("Send Email");
  const [aiPrompt, setAiPrompt] = useState("");

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"Editor" | "Viewer">("Editor");

  const totalWorkflows = workflows.length;
  const activeWorkflows = workflows.filter((w) => w.status === "Active").length;
  const totalExecutions = workflows.reduce((total, w) => total + w.runs, 0);
  const draftWorkflows = workflows.filter((w) => w.status === "Draft").length;

  const filteredWorkflows = workflows.filter((w) =>
    w.name.toLowerCase().includes(search.toLowerCase())
  );

  function triggerLiveTestRun(wf: Workflow) {
    setSimulatingWf(wf);
    setSimStep(1);

    setTimeout(() => setSimStep(2), 650);
    setTimeout(() => setSimStep(3), 1300);
    setTimeout(() => {
      setSimStep(4);
      const latency = `${Math.floor(115 + Math.random() * 80)} ms`;
      const nowTime = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      setWorkflows((prev) =>
        prev.map((item) =>
          item.id === wf.id
            ? {
                ...item,
                status: "Active",
                runs: item.runs + 1,
                lastRun: "Just now",
              }
            : item
        )
      );

      const newLog: ExecutionLog = {
        id: `EXEC-${Math.floor(9043 + Math.random() * 900)}`,
        workflowName: wf.name,
        trigger: wf.trigger,
        condition: wf.condition,
        action: wf.action,
        timestamp: `Today, ${nowTime}`,
        duration: latency,
        status: "Success",
        payload: {
          executionMode: "LIVE_TEST_SIMULATOR",
          triggeredBy: userName,
          triggerEvent: wf.trigger,
          conditionChecked: wf.condition,
          conditionPassed: true,
          actionExecuted: wf.action,
          responseTime: latency,
        },
      };

      setLogs((prev) => [newLog, ...prev]);
    }, 1950);
  }

  function handleAiGenerate() {
    if (!aiPrompt.trim()) return;
    const promptLower = aiPrompt.toLowerCase();
    setName(aiPrompt.slice(0, 32));

    if (promptLower.includes("user") || promptLower.includes("signup")) {
      setTrigger("New User");
    } else if (promptLower.includes("timer") || promptLower.includes("schedule")) {
      setTrigger("Schedule / Timer");
    } else {
      setTrigger("Form Submission");
    }

    if (promptLower.includes("approve")) {
      setCondition("If Status Is Approved");
    } else if (promptLower.includes("1000") || promptLower.includes("amount")) {
      setCondition("If Amount Greater Than 1000");
    } else {
      setCondition("Always");
    }

    if (promptLower.includes("notify") || promptLower.includes("alert")) {
      setAction("Send Notification");
    } else if (promptLower.includes("report")) {
      setAction("Create Report");
    } else {
      setAction("Send Email");
    }
    setAiPrompt("");
  }

  function createWorkflow(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const newWorkflow: Workflow = {
      id: Date.now(),
      name: name.trim(),
      status: "Draft",
      runs: 0,
      trigger,
      condition,
      action,
      lastRun: "Just created",
    };

    setWorkflows((previous) => [newWorkflow, ...previous]);
    setName("");
    setTrigger("Form Submission");
    setCondition("Always");
    setAction("Send Email");
    setShowForm(false);
    setActiveTab("Workflows");
  }

  function toggleWorkflow(id: number) {
    setWorkflows((previous) =>
      previous.map((w) =>
        w.id === id
          ? {
              ...w,
              status: w.status === "Active" ? "Draft" : "Active",
              runs: w.status === "Draft" ? w.runs + 1 : w.runs,
              lastRun: w.status === "Draft" ? "Just now" : w.lastRun,
            }
          : w
      )
    );
  }

  function deleteWorkflow(id: number) {
    if (window.confirm("Are you sure you want to delete this workflow?")) {
      setWorkflows((previous) => previous.filter((w) => w.id !== id));
    }
  }

  function handleInviteMember(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    const rawName = inviteEmail.split("@")[0].replace(/[._]/g, " ");
    const formattedName = rawName.replace(/\b\w/g, (l) => l.toUpperCase());

    setMembers((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: formattedName,
        email: inviteEmail.trim(),
        role: inviteRole,
        initials: getInitials(formattedName),
      },
    ]);
    setInviteEmail("");
  }

  function selectTab(tab: string) {
    setActiveTab(tab);
    setShowForm(false);
    setSearch("");
  }

  return (
    <div className={`dashboard-layout ${darkMode ? "dark-theme" : ""}`}>
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <div className="brand-badge">
            <Zap size={18} />
          </div>
          <div className="dashboard-logo">
            FlowOps<span>.</span>
          </div>
        </div>

        <p className="sidebar-caption">WORKSPACE</p>

        <nav className="sidebar-navigation">
          {navigation.map((item) => {
            const IconComponent = item.icon;
            return (
              <button
                key={item.name}
                className={`sidebar-link ${
                  activeTab === item.name && !showForm ? "active" : ""
                }`}
                onClick={() => selectTab(item.name)}
              >
                <IconComponent size={18} className="sidebar-icon" />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <HelpCircle size={18} />
            </div>
            <h4>Need help?</h4>
            <p>Explore workflow docs & automation guides.</p>
            <button onClick={() => alert("FlowOps Documentation & Support Center")}>
              Get Support
            </button>
          </div>

          <div className="sidebar-user">
            <div className="user-avatar">{userInitials}</div>
            <div>
              <strong>{userName}</strong>
              <span>Workspace Admin</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div className="header-breadcrumb">
            <span>Workspace</span>
            <span>/</span>
            <strong>{showForm ? "Visual Workflow Builder" : activeTab}</strong>
          </div>

          <div className="header-actions">
            <div className="live-pill">
              <span className="pulse-dot" />
              Engine Online
            </div>

            <button
              className="theme-toggle-btn"
              onClick={() => setDarkMode((prev) => !prev)}
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <button
              className="notification-button"
              title="Notifications"
              onClick={() => alert("All automation workers are healthy!")}
            >
              <Bell size={18} />
              <span className="notif-badge" />
            </button>

            <div className="header-profile">
              <div className="user-avatar">{userInitials}</div>
              <div>
                <strong>{userName}</strong>
                <span>Admin</span>
              </div>
            </div>

            {onLogout && (
              <button
                className="header-logout-btn"
                onClick={onLogout}
                title="Logout"
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            )}
          </div>
        </header>

        <section className="dashboard-content">
          <div className="page-heading">
            <div>
              <p className="welcome-text">WELCOME BACK, {firstName} 👋</p>
              <h1>{showForm ? "Create Workflow" : activeTab}</h1>
              <p className="page-description">
                Design, automate, and monitor your team operations in real time.
              </p>
            </div>

            {!showForm && (
              <button
                className="primary-button"
                onClick={() => setShowForm(true)}
              >
                <Plus size={18} />
                Create Workflow
              </button>
            )}
          </div>

          {showForm && (
            <section className="content-card form-card">
              <div className="section-heading">
                <div>
                  <h2>Visual Workflow Builder</h2>
                  <p>
                    Use AI or configure your Trigger → Condition → Action pipeline.
                  </p>
                </div>
                <button
                  className="close-button"
                  onClick={() => setShowForm(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="ai-assistant-box">
                <div className="ai-label">
                  <Sparkles size={16} />
                  <span>AI Workflow Assistant</span>
                </div>
                <div className="ai-input-row">
                  <input
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Describe automation e.g. 'When new user signs up, send welcome email'..."
                  />
                  <button
                    type="button"
                    className="ai-generate-btn"
                    onClick={handleAiGenerate}
                  >
                    Auto-Fill Nodes
                  </button>
                </div>
              </div>

              <div className="visual-pipeline-canvas">
                <div className="pipeline-node trigger-node">
                  <span className="node-tag">1. TRIGGER</span>
                  <strong>{trigger}</strong>
                </div>

                <div className="pipeline-connector">
                  <div className="connector-line" />
                  <ArrowRight size={16} />
                </div>

                <div className="pipeline-node condition-node">
                  <span className="node-tag">2. CONDITION</span>
                  <strong>{condition}</strong>
                </div>

                <div className="pipeline-connector">
                  <div className="connector-line" />
                  <ArrowRight size={16} />
                </div>

                <div className="pipeline-node action-node">
                  <span className="node-tag">3. ACTION</span>
                  <strong>{action}</strong>
                </div>
              </div>

              <form onSubmit={createWorkflow}>
                <div className="form-field">
                  <label htmlFor="workflow-name">Workflow Name</label>
                  <input
                    id="workflow-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Student Registration"
                    required
                  />
                </div>

                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="workflow-trigger">Select Trigger</label>
                    <select
                      id="workflow-trigger"
                      value={trigger}
                      onChange={(e) => setTrigger(e.target.value)}
                    >
                      <option>Form Submission</option>
                      <option>New User</option>
                      <option>Schedule / Timer</option>
                      <option>Manual Trigger</option>
                      <option>New Order</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="workflow-condition">Select Condition</label>
                    <select
                      id="workflow-condition"
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                    >
                      <option>Always</option>
                      <option>If Email Exists</option>
                      <option>If Amount Greater Than 1000</option>
                      <option>If Status Is Approved</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="workflow-action">Select Action</label>
                    <select
                      id="workflow-action"
                      value={action}
                      onChange={(e) => setAction(e.target.value)}
                    >
                      <option>Send Email</option>
                      <option>Send Notification</option>
                      <option>Update Database</option>
                      <option>Create Report</option>
                    </select>
                  </div>
                </div>

                <div className="form-actions">
                  <button type="submit" className="primary-button">
                    <CheckCircle2 size={18} />
                    Save & Publish Draft
                  </button>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          )}

          {!showForm && activeTab === "Overview" && (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total Workflows</span>
                    <span className="stat-icon purple">
                      <WorkflowIcon size={18} />
                    </span>
                  </div>
                  <h2>{totalWorkflows}</h2>
                  <p>All configured pipelines</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Active Workflows</span>
                    <span className="stat-icon green">
                      <CheckCircle2 size={18} />
                    </span>
                  </div>
                  <h2>{activeWorkflows}</h2>
                  <p>Listening for triggers</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total Executions</span>
                    <span className="stat-icon blue">
                      <Zap size={18} />
                    </span>
                  </div>
                  <h2>{totalExecutions}</h2>
                  <p>99.2% success rate</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Draft Workflows</span>
                    <span className="stat-icon orange">
                      <FileEdit size={18} />
                    </span>
                  </div>
                  <h2>{draftWorkflows}</h2>
                  <p>Ready to activate</p>
                </div>
              </div>

              <div className="overview-grid">
                <section className="content-card recent-card">
                  <div className="section-heading">
                    <div>
                      <h2>Recent Workflows</h2>
                      <p>Quick view and live test execution of your pipelines.</p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => selectTab("Workflows")}
                    >
                      View all →
                    </button>
                  </div>

                  <WorkflowTable
                    workflows={workflows.slice(0, 4)}
                    onToggle={toggleWorkflow}
                    onDelete={deleteWorkflow}
                    onTestRun={triggerLiveTestRun}
                    compact
                  />
                </section>

                <section className="content-card activity-card">
                  <div className="section-heading">
                    <div>
                      <h2>Live Activity Feed</h2>
                      <p>Recent workspace events.</p>
                    </div>
                  </div>

                  {workflows.slice(0, 4).map((wf) => (
                    <div className="activity-item" key={wf.id}>
                      <span
                        className={`activity-dot ${
                          wf.status === "Active" ? "green-dot" : "orange-dot"
                        }`}
                      >
                        {wf.status === "Active" ? (
                          <CheckCircle2 size={15} />
                        ) : (
                          <Clock size={15} />
                        )}
                      </span>
                      <div>
                        <strong>{wf.name}</strong>
                        <p>
                          {wf.status === "Active"
                            ? `Active • Trigger: ${wf.trigger}`
                            : "Saved as draft"}
                        </p>
                        <small>{wf.lastRun || "Recently"}</small>
                      </div>
                    </div>
                  ))}
                </section>
              </div>
            </>
          )}

          {!showForm && activeTab === "Workflows" && (
            <section className="content-card">
              <div className="section-heading workflow-heading">
                <div>
                  <h2>All Workflows</h2>
                  <p>Create, test run, activate and manage your workflows.</p>
                </div>
                <div className="search-box">
                  <Search size={16} className="search-icon" />
                  <input
                    className="search-input"
                    placeholder="Search workflows..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <WorkflowTable
                workflows={filteredWorkflows}
                onToggle={toggleWorkflow}
                onDelete={deleteWorkflow}
                onTestRun={triggerLiveTestRun}
              />
              {filteredWorkflows.length === 0 && (
                <p className="empty-message">
                  No workflows found matching "{search}".
                </p>
              )}
            </section>
          )}

          {!showForm && activeTab === "Templates" && (
            <section className="template-grid">
              {[
                {
                  icon: Mail,
                  tag: "Communication",
                  title: "Email Automation",
                  description:
                    "Automatically dispatch personalized emails right after a form submission.",
                },
                {
                  icon: UserPlus,
                  tag: "Onboarding",
                  title: "New User Welcome",
                  description:
                    "Welcome new workspace members with an instant onboarding notification.",
                },
                {
                  icon: ClipboardCheck,
                  tag: "Operations",
                  title: "Approval Workflow",
                  description:
                    "Route requests to faculty or managers and log approval decisions.",
                },
                {
                  icon: PieChart,
                  tag: "Reporting",
                  title: "Report Generation",
                  description:
                    "Schedule recurring weekly summary reports for your team operations.",
                },
              ].map((tpl) => {
                const TplIcon = tpl.icon;
                return (
                  <div className="content-card template-card" key={tpl.title}>
                    <div className="template-top">
                      <div className="template-icon">
                        <TplIcon size={20} />
                      </div>
                      <span className="template-tag">{tpl.tag}</span>
                    </div>
                    <h3>{tpl.title}</h3>
                    <p>{tpl.description}</p>
                    <button
                      className="secondary-button full-width"
                      onClick={() => {
                        setName(tpl.title);
                        setShowForm(true);
                      }}
                    >
                      Use Template →
                    </button>
                  </div>
                );
              })}
            </section>
          )}

          {!showForm && activeTab === "Execution History" && (
            <section className="content-card">
              <div className="section-heading">
                <div>
                  <h2>Execution History</h2>
                  <p>
                    Click any execution row to inspect step trace and JSON payload.
                  </p>
                </div>
              </div>

              <div className="table-wrapper">
                <table className="workflow-table clickable-rows">
                  <thead>
                    <tr>
                      <th>Run ID</th>
                      <th>Workflow</th>
                      <th>Trigger Event</th>
                      <th>Action Executed</th>
                      <th>Latency</th>
                      <th>Timestamp</th>
                      <th>Status</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.id} onClick={() => setSelectedLog(log)}>
                        <td>
                          <span className="pill-tag">{log.id}</span>
                        </td>
                        <td className="workflow-name">{log.workflowName}</td>
                        <td>{log.trigger}</td>
                        <td>{log.action}</td>
                        <td>{log.duration}</td>
                        <td>{log.timestamp}</td>
                        <td>
                          <span
                            className={`status-badge ${
                              log.status === "Success" ? "active" : "draft"
                            }`}
                          >
                            <span className="status-dot" />
                            {log.status}
                          </span>
                        </td>
                        <td>
                          <span className="inspect-link">
                            Inspect <ChevronRight size={14} />
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {!showForm && activeTab === "Analytics" && (
            <section className="content-card analytics-card">
              <div className="section-heading">
                <div>
                  <h2>Workflow Analytics</h2>
                  <p>Weekly automation throughput and execution distribution.</p>
                </div>
              </div>

              <div className="analytics-summary">
                <div className="analytics-metric">
                  <span>Total Executions</span>
                  <strong>{totalExecutions}</strong>
                </div>
                <div className="analytics-metric">
                  <span>Active Pipelines</span>
                  <strong>{activeWorkflows}</strong>
                </div>
                <div className="analytics-metric">
                  <span>Avg. Execution Speed</span>
                  <strong>185 ms</strong>
                </div>
              </div>

              <h3 className="chart-title">Weekly Execution Trend</h3>
              <div style={{ width: "100%", height: 260, marginBottom: 28 }}>
                <ResponsiveContainer>
                  <AreaChart data={weeklyChartData}>
                    <defs>
                      <linearGradient id="colorRuns" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={darkMode ? "#334155" : "#e2e8f0"}
                    />
                    <XAxis
                      dataKey="day"
                      stroke={darkMode ? "#94a3b8" : "#64748b"}
                      fontSize={12}
                    />
                    <YAxis
                      stroke={darkMode ? "#94a3b8" : "#64748b"}
                      fontSize={12}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: darkMode ? "#1e293b" : "#ffffff",
                        borderColor: darkMode ? "#334155" : "#e2e8f0",
                        color: darkMode ? "#f8fafc" : "#0f172a",
                        borderRadius: "10px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="runs"
                      stroke="#6366f1"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorRuns)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <h3 className="chart-title">Executions by Workflow</h3>
              {workflows.map((workflow) => (
                <div className="bar-row" key={workflow.id}>
                  <div className="bar-label">
                    <span>{workflow.name}</span>
                    <strong>{workflow.runs} runs</strong>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${
                          totalExecutions === 0
                            ? 0
                            : Math.max((workflow.runs / totalExecutions) * 100, 4)
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </section>
          )}

          {!showForm && activeTab === "Team" && (
            <section className="content-card">
              <div className="section-heading">
                <div>
                  <h2>Team & Access Control</h2>
                  <p>Invite collaborators and assign workspace roles.</p>
                </div>
              </div>

              <form className="invite-bar" onSubmit={handleInviteMember}>
                <input
                  type="email"
                  placeholder="Enter teammate email (e.g. rahul@gla.ac.in)"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  required
                />
                <select
                  value={inviteRole}
                  onChange={(e) =>
                    setInviteRole(e.target.value as "Editor" | "Viewer")
                  }
                >
                  <option value="Editor">Editor</option>
                  <option value="Viewer">Viewer</option>
                </select>
                <button type="submit" className="primary-button">
                  <UserPlus size={16} />
                  Invite Member
                </button>
              </form>

              <div className="team-list">
                {members.map((member) => (
                  <div className="team-member" key={member.id}>
                    <div className="user-avatar">{member.initials}</div>
                    <div className="team-member-info">
                      <strong>{member.name}</strong>
                      <span>{member.email}</span>
                    </div>
                    <span className={`role-badge ${member.role.toLowerCase()}`}>
                      <ShieldCheck size={14} />
                      {member.role}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {!showForm && activeTab === "Settings" && (
            <section className="content-card settings-card">
              <div className="section-heading">
                <div>
                  <h2>Workspace Settings</h2>
                  <p>Manage your workspace profile and preferences.</p>
                </div>
              </div>

              <div className="settings-profile">
                <div className="large-avatar">{userInitials}</div>
                <div>
                  <h3>{userName}</h3>
                  <p>Workspace Administrator • FlowOps Pro</p>
                </div>
              </div>

              <div className="form-field settings-field">
                <label>Workspace Name</label>
                <input defaultValue="FlowOps Automation Workspace" />
              </div>

              <div className="form-field settings-field">
                <label>Admin Email Address</label>
                <input defaultValue={userEmail} type="email" />
              </div>

              <button
                className="primary-button"
                onClick={() => alert("Workspace settings saved!")}
              >
                Save Changes
              </button>
            </section>
          )}
        </section>
      </main>

      {/* LIVE TEST RUN SIMULATOR MODAL */}
      {simulatingWf && (
        <div
          className="modal-backdrop"
          onClick={() => simStep === 4 && setSimulatingWf(null)}
        >
          <div className="simulator-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sim-header">
              <div>
                <span className="sim-badge">LIVE EXECUTION SIMULATOR</span>
                <h3>{simulatingWf.name}</h3>
              </div>
              {simStep === 4 && (
                <button
                  className="close-button"
                  onClick={() => setSimulatingWf(null)}
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="sim-steps">
              <div className={`sim-step ${simStep >= 1 ? "done" : ""}`}>
                {simStep > 1 ? (
                  <CheckCircle2 size={18} className="step-ok" />
                ) : (
                  <Loader2 size={18} className="spin" />
                )}
                <div>
                  <strong>Step 1: Trigger Listener</strong>
                  <p>Received event: {simulatingWf.trigger}</p>
                </div>
              </div>

              <div className={`sim-step ${simStep >= 2 ? "done" : ""}`}>
                {simStep > 2 ? (
                  <CheckCircle2 size={18} className="step-ok" />
                ) : simStep === 2 ? (
                  <Loader2 size={18} className="spin" />
                ) : (
                  <Clock size={18} />
                )}
                <div>
                  <strong>Step 2: Condition Evaluation</strong>
                  <p>Checked rule: {simulatingWf.condition} → TRUE</p>
                </div>
              </div>

              <div className={`sim-step ${simStep >= 3 ? "done" : ""}`}>
                {simStep === 4 ? (
                  <CheckCircle2 size={18} className="step-ok" />
                ) : simStep === 3 ? (
                  <Loader2 size={18} className="spin" />
                ) : (
                  <Clock size={18} />
                )}
                <div>
                  <strong>Step 3: Action Execution</strong>
                  <p>Dispatched: {simulatingWf.action}</p>
                </div>
              </div>
            </div>

            {simStep === 4 && (
              <div className="sim-footer">
                <div className="sim-success-banner">
                  ✓ Execution completed & logged to Execution History!
                </div>
                <div className="sim-footer-btns">
                  <button
                    className="secondary-button"
                    onClick={() => {
                      setSimulatingWf(null);
                      selectTab("Execution History");
                    }}
                  >
                    View Logs
                  </button>
                  <button
                    className="primary-button"
                    onClick={() => setSimulatingWf(null)}
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* EXECUTION LOG DETAILS SLIDE-OVER DRAWER */}
      {selectedLog && (
        <div className="drawer-backdrop" onClick={() => setSelectedLog(null)}>
          <div className="log-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <span className="pill-tag">{selectedLog.id}</span>
                <h3>{selectedLog.workflowName}</h3>
              </div>
              <button
                className="close-button"
                onClick={() => setSelectedLog(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="drawer-meta">
              <div>
                <span>Status</span>
                <strong>{selectedLog.status}</strong>
              </div>
              <div>
                <span>Latency</span>
                <strong>{selectedLog.duration}</strong>
              </div>
              <div>
                <span>Timestamp</span>
                <strong>{selectedLog.timestamp}</strong>
              </div>
            </div>

            <h4 className="drawer-section-title">Pipeline Execution Trace</h4>
            <div className="drawer-trace">
              <div className="trace-item">
                <CheckCircle2 size={16} />
                <span>Trigger: {selectedLog.trigger}</span>
              </div>
              <div className="trace-item">
                <CheckCircle2 size={16} />
                <span>Condition: {selectedLog.condition}</span>
              </div>
              <div className="trace-item">
                <CheckCircle2 size={16} />
                <span>Action: {selectedLog.action}</span>
              </div>
            </div>

            <h4 className="drawer-section-title">
              <Terminal size={15} /> Event Payload (JSON)
            </h4>
            <pre className="json-viewer">
              {JSON.stringify(selectedLog.payload, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

type WorkflowTableProps = {
  workflows: Workflow[];
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onTestRun: (wf: Workflow) => void;
  compact?: boolean;
};

function WorkflowTable({
  workflows,
  onToggle,
  onDelete,
  onTestRun,
  compact = false,
}: WorkflowTableProps) {
  return (
    <div className="table-wrapper">
      <table className="workflow-table">
        <thead>
          <tr>
            <th>Workflow Name</th>
            {!compact && <th>Trigger</th>}
            {!compact && <th>Condition</th>}
            {!compact && <th>Action</th>}
            <th>Status</th>
            <th>Executions</th>
            <th>Manage</th>
          </tr>
        </thead>
        <tbody>
          {workflows.map((workflow) => (
            <tr key={workflow.id}>
              <td className="workflow-name">{workflow.name}</td>
              {!compact && (
                <td>
                  <span className="pill-tag">{workflow.trigger}</span>
                </td>
              )}
              {!compact && <td>{workflow.condition}</td>}
              {!compact && <td>{workflow.action}</td>}
              <td>
                <span className={`status-badge ${workflow.status.toLowerCase()}`}>
                  <span className="status-dot" />
                  {workflow.status}
                </span>
              </td>
              <td>
                <strong>{workflow.runs}</strong>
              </td>
              <td>
                <div className="table-actions">
                  <button
                    className="test-run-btn"
                    onClick={() => onTestRun(workflow)}
                    title="Run live simulation"
                  >
                    <Zap size={12} />
                    Test Run
                  </button>
                  <button
                    className={`small-action ${
                      workflow.status === "Active" ? "deactivate" : "activate"
                    }`}
                    onClick={() => onToggle(workflow.id)}
                  >
                    <Play size={12} />
                    {workflow.status === "Active" ? "Pause" : "Activate"}
                  </button>
                  <button
                    className="delete-action"
                    title="Delete workflow"
                    onClick={() => onDelete(workflow.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}