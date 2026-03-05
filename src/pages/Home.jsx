/**
 * pages/Home.jsx
 *
 * Landing page with two primary CTAs:
 *   → Register Complaint
 *   → Track Complaint
 */

import "./Home.css";

const FEATURES = [
  {
    icon: "📝", color: "#EFF6FF",
    title: "Easy Registration",
    desc:  "Fill a simple form to log your complaint in under 2 minutes.",
  },
  {
    icon: "📍", color: "#E8F5E9",
    title: "Share Location",
    desc:  "Pinpoint the problem with a manual address or automatic GPS.",
  },
  {
    icon: "📎", color: "#FFF3E0",
    title: "Add Evidence",
    desc:  "Attach photos and videos to help authorities act faster.",
  },
  {
    icon: "🔍", color: "#F3E5F5",
    title: "Real-Time Tracking",
    desc:  "Track your complaint status anytime using your unique ID.",
  },
];

const STATS = [
  { val: "12,400+", label: "Complaints Resolved" },
  { val: "96%",     label: "Satisfaction Rate"   },
  { val: "48 hrs",  label: "Avg. Response Time"  },
  { val: "24 / 7",  label: "Portal Availability" },
];

export default function HomePage({ onNavigate }) {
  return (
    <div className="page">

      {/* ── Hero ── */}
      <section className="home-hero" aria-label="Hero section">
        <div className="home-badge">🏛️ Official Citizen Portal</div>
        <h1 className="display-heading">
          Your Voice.<br />
          <em>Heard &amp; Resolved.</em>
        </h1>
        <p className="home-desc">
          Report civic issues directly to the right department. Submit complaints,
          share evidence, and track resolution — all in one place.
        </p>
        <div className="home-actions">
          <button
            className="btn btn-primary btn-lg"
            onClick={() => onNavigate("submit")}
            aria-label="Register a new complaint"
          >
            📝 Register Complaint
          </button>
          <button
            className="btn btn-ghost btn-lg"
            onClick={() => onNavigate("track")}
            aria-label="Track an existing complaint"
          >
            🔍 Track Complaint
          </button>
        </div>
      </section>

      {/* ── Feature Cards ── */}
      <section className="home-cards" aria-label="Key features">
        {FEATURES.map((f) => (
          <div className="home-feature-card" key={f.title}>
            <div
              className="home-feature-icon"
              style={{ background: f.color }}
              aria-hidden="true"
            >
              {f.icon}
            </div>
            <div className="home-feature-title">{f.title}</div>
            <div className="home-feature-desc">{f.desc}</div>
          </div>
        ))}
      </section>

      {/* ── Stats ── */}
      <section className="home-stats" aria-label="Portal statistics">
        {STATS.map((s) => (
          <div key={s.label} className="home-stat">
            <div className="home-stat-value">{s.val}</div>
            <div className="home-stat-label">{s.label}</div>
          </div>
        ))}
      </section>

      {/* ── Demo notice ── */}
      <div style={{ textAlign: "center", marginTop: 48 }}>
        <div className="alert alert-info" style={{ display: "inline-flex", maxWidth: 480, textAlign: "left" }}>
          <span>ℹ️</span>
          <span>
            <strong>Demo mode active.</strong> Submissions are simulated — no data is sent to a real
            server. To connect your backend, set{" "}
            <code>USE_MOCK_API = false</code> and update <code>BASE_API_URL</code> in{" "}
            <code>src/config/api.js</code>.
          </span>
        </div>
      </div>

    </div>
  );
}
