import { useState } from "react";
import {
  Zap,
  ArrowRight,
  CheckCircle2,
  Workflow,
  BarChart3,
  Users,
  Sparkles,
  ShieldCheck,
  Play,
  ArrowLeft,
} from "lucide-react";
import Dashboard from "./Dashboard";
import "./AuthPages.css";

type Page = "landing" | "login" | "signup" | "dashboard";

function formatNameFromEmail(emailStr: string): string {
  const prefix = emailStr.split("@")[0] || "Workspace Admin";
  return prefix
    .replace(/[._-]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function App() {
  const [page, setPage] = useState<Page>("landing");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState({
    name: "Tanya Upadhyay",
    email: "tanya@flowops.io",
  });

  const validatePasswordFrontend = (pwd: string): string | null => {
    if (pwd.length < 6) {
      return "Password must be at least 6 characters long.";
    }
    if (!/[a-zA-Z]/.test(pwd)) {
      return "Password must contain at least one letter (A-Z or a-z).";
    }
    if (!/[0-9]/.test(pwd)) {
      return "Password must contain at least one digit (0-9).";
    }
    return null;
  };

  const validateEmailFrontend = (mail: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(mail.trim());
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);

    if (!email.trim() || !password) {
      const msg = "Please enter both email and password.";
      setAuthError(msg);
      alert(msg);
      return;
    }

    if (!validateEmailFrontend(email)) {
      const msg = "Please enter a valid email address.";
      setAuthError(msg);
      alert(msg);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        const errorMsg = data.message || "Invalid email or password.";
        setAuthError(errorMsg);
        alert(errorMsg);
        return;
      }

      if (data.token) {
        localStorage.setItem("flowops_token", data.token);
      }
      setCurrentUser({
        name: data.user?.name || formatNameFromEmail(email.trim()),
        email: data.user?.email || email.trim(),
      });
      setAuthError(null);
      setPage("dashboard");
    } catch (err) {
      console.error("Login failed:", err);
      const connError = "Unable to connect to FlowOps backend. Ensure backend is running on http://localhost:5000";
      setAuthError(connError);
      alert(connError);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);

    if (!name.trim() || !email.trim() || !password) {
      const msg = "Please fill all required fields.";
      setAuthError(msg);
      alert(msg);
      return;
    }

    if (!validateEmailFrontend(email)) {
      const msg = "Please provide a valid email address.";
      setAuthError(msg);
      alert(msg);
      return;
    }

    const pwdError = validatePasswordFrontend(password);
    if (pwdError) {
      setAuthError(pwdError);
      alert(pwdError);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const errorMsg = data.message || "Registration failed";
        setAuthError(errorMsg);
        alert(errorMsg);
        return;
      }

      if (data.token) {
        localStorage.setItem("flowops_token", data.token);
      }
      setCurrentUser({
        name: data.user?.name || name.trim(),
        email: data.user?.email || email.trim(),
      });
      setAuthError(null);
      setPage("dashboard");
    } catch (err) {
      console.error("Signup failed:", err);
      const connError = "Unable to connect to FlowOps backend. Ensure backend is running on http://localhost:5000";
      setAuthError(connError);
      alert(connError);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoOpen = () => {
    setCurrentUser({
      name: "Tanya Upadhyay",
      email: "tanya@flowops.io",
    });
    setPage("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("flowops_token");
    setEmail("");
    setPassword("");
    setName("");
    setPage("landing");
  };

  if (page === "dashboard") {
    return (
      <Dashboard
        userName={currentUser.name}
        userEmail={currentUser.email}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="auth-app">
      <div className="bg-glow glow-1" />
      <div className="bg-glow glow-2" />

      <nav className="navbar">
        <div className="logo" onClick={() => setPage("landing")}>
          <div className="logo-icon">
            <Zap size={18} />
          </div>
          FlowOps<span>.</span>
        </div>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <button className="nav-login" onClick={() => { setAuthError(null); setPage("login"); }}>
            Login
          </button>
          <button className="nav-signup" onClick={() => { setAuthError(null); setPage("signup"); }}>
            Get Started <ArrowRight size={15} />
          </button>
        </div>
      </nav>

      {page === "landing" && (
        <>
          <section className="hero">
            <div className="hero-content">
              <div className="hero-badge">
                <Sparkles size={14} />
                <span>NEXT-GEN WORKFLOW AUTOMATION ENGINE</span>
              </div>

              <h1>
                Automate Your Work.
                <br />
                <span>Scale Without Limits.</span>
              </h1>

              <p className="hero-description">
                FlowOps empowers engineering and operations teams to build
                visual triggers, automate repetitive approvals, and monitor
                real-time execution pipelines—all in one unified workspace.
              </p>

              <div className="hero-buttons">
                <button
                  className="primary-cta"
                  onClick={() => setPage("signup")}
                >
                  Start Building Free <ArrowRight size={17} />
                </button>
                <button
                  className="secondary-cta"
                  onClick={handleDemoOpen}
                >
                  <Play size={15} /> Live Demo Dashboard
                </button>
              </div>

              <div className="hero-trust">
                <span>
                  <CheckCircle2 size={15} /> No-code Visual Builder
                </span>
                <span>
                  <CheckCircle2 size={15} /> AI Prompt Generation
                </span>
                <span>
                  <CheckCircle2 size={15} /> Real-Time Analytics
                </span>
              </div>
            </div>

            <div className="hero-card">
              <div className="card-top">
                <div className="card-title-group">
                  <Workflow size={18} className="card-icon" />
                  <span>Live Execution Engine</span>
                </div>
                <span className="live-dot">
                  <span className="ping" /> Active
                </span>
              </div>

              <div className="hero-pipeline-preview">
                <div className="mini-node trigger">
                  <small>TRIGGER</small>
                  <strong>Form Submission</strong>
                </div>
                <div className="mini-arrow">↓</div>
                <div className="mini-node action">
                  <small>ACTION</small>
                  <strong>Instant Email + Slack Alert</strong>
                </div>
              </div>

              <div className="mini-stats-row">
                <div className="mini-stat">
                  <span>Workflows</span>
                  <strong>12</strong>
                </div>
                <div className="mini-stat">
                  <span>Success Rate</span>
                  <strong>99.8%</strong>
                </div>
                <div className="mini-stat">
                  <span>Tasks Run</span>
                  <strong>1,240</strong>
                </div>
              </div>

              <div className="workflow-status">
                <ShieldCheck size={16} /> All automation workers healthy
              </div>
            </div>
          </section>

          <section className="features" id="features">
            <p className="tagline">CORE CAPABILITIES</p>
            <h2>Everything You Need to Automate Smarter</h2>

            <div className="feature-grid">
              <div className="feature-card">
                <div className="feature-icon purple">
                  <Workflow size={22} />
                </div>
                <h3>Visual Workflow Builder</h3>
                <p>
                  Connect triggers, conditional logic, and automated actions
                  with an intuitive pipeline designer.
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon cyan">
                  <Sparkles size={22} />
                </div>
                <h3>AI Pipeline Assistant</h3>
                <p>
                  Describe your automation in plain English and let FlowOps
                  auto-configure your workflow nodes.
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon emerald">
                  <BarChart3 size={22} />
                </div>
                <h3>Real-Time Analytics</h3>
                <p>
                  Monitor execution latency, run counts, and throughput with
                  interactive visual charts.
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon amber">
                  <Users size={22} />
                </div>
                <h3>Team Access Control</h3>
                <p>
                  Collaborate across departments with role-based Admin, Editor,
                  and Viewer permissions.
                </p>
              </div>
            </div>
          </section>

          <section className="how-section" id="how-it-works">
            <p className="tagline">HOW IT WORKS</p>
            <h2>From Idea to Automation in 4 Steps</h2>
            <div className="steps">
              <div className="step-card">
                <span className="step-num">01</span>
                <h3>Create</h3>
                <p>Start from scratch, pick a template, or use AI.</p>
              </div>
              <div className="step-card">
                <span className="step-num">02</span>
                <h3>Configure</h3>
                <p>Set event triggers, conditions, and target actions.</p>
              </div>
              <div className="step-card">
                <span className="step-num">03</span>
                <h3>Activate</h3>
                <p>Publish your pipeline with a single click.</p>
              </div>
              <div className="step-card">
                <span className="step-num">04</span>
                <h3>Monitor</h3>
                <p>Track live execution history and performance.</p>
              </div>
            </div>
          </section>

          <footer className="footer">
            <div className="footer-brand">
              FlowOps<span>.</span>
            </div>
            <p>Intelligent Workflow Automation Platform • B.Tech Major Project</p>
            <p className="copyright">© 2026 FlowOps. All rights reserved.</p>
          </footer>
        </>
      )}

      {page === "login" && (
        <section className="auth-section">
          <form className="auth-card" onSubmit={handleLogin}>
            <div className="auth-header">
              <div className="logo-icon">
                <Zap size={20} />
              </div>
              <h1>Welcome Back</h1>
              <p>Sign in to access your FlowOps workspace</p>
            </div>

            {authError && (
              <div
                style={{
                  padding: "10px 14px",
                  marginBottom: "16px",
                  borderRadius: "10px",
                  backgroundColor: "rgba(239, 68, 68, 0.15)",
                  border: "1px solid rgba(239, 68, 68, 0.35)",
                  color: "#fca5a5",
                  fontSize: "13px",
                  lineHeight: "1.45",
                  textAlign: "center",
                }}
              >
                {authError}
              </div>
            )}

            <label>Email Address</label>
            <input
              type="email"
              placeholder="name@flowops.io"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Signing In..." : (
                <>Sign In to Workspace <ArrowRight size={16} /></>
              )}
            </button>

            <p className="switch-auth">
              Don't have an account?{" "}
              <span onClick={() => { setAuthError(null); setPage("signup"); }}>Create account</span>
            </p>
            <button
              type="button"
              className="back-button"
              onClick={() => setPage("landing")}
            >
              <ArrowLeft size={14} /> Back to Home
            </button>
          </form>
        </section>
      )}

      {page === "signup" && (
        <section className="auth-section">
          <form className="auth-card" onSubmit={handleSignup}>
            <div className="auth-header">
              <div className="logo-icon">
                <Zap size={20} />
              </div>
              <h1>Create Workspace</h1>
              <p>Start automating your team's repetitive tasks</p>
            </div>

            {authError && (
              <div
                style={{
                  padding: "10px 14px",
                  marginBottom: "16px",
                  borderRadius: "10px",
                  backgroundColor: "rgba(239, 68, 68, 0.15)",
                  border: "1px solid rgba(239, 68, 68, 0.35)",
                  color: "#fca5a5",
                  fontSize: "13px",
                  lineHeight: "1.45",
                  textAlign: "center",
                }}
              >
                {authError}
              </div>
            )}

            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label>Work Email</label>
            <input
              type="email"
              placeholder="name@flowops.io"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Launching..." : (
                <>Launch Free Workspace <ArrowRight size={16} /></>
              )}
            </button>

            <p className="switch-auth">
              Already have an account?{" "}
              <span onClick={() => { setAuthError(null); setPage("login"); }}>Sign in</span>
            </p>
            <button
              type="button"
              className="back-button"
              onClick={() => setPage("landing")}
            >
              <ArrowLeft size={14} /> Back to Home
            </button>
          </form>
        </section>
      )}
    </div>
  );
}