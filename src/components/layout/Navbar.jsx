/**
 * components/layout/Navbar.jsx
 *
 * Sticky top navigation bar.
 * Props:
 *   onNavigate(page) — shared navigation callback from App.jsx
 */

import "./Navbar.css";

export default function Navbar({ onNavigate }) {
  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      <div className="navbar-inner">

        {/* Brand / Logo */}
        <button
          className="navbar-brand"
          onClick={() => onNavigate("home")}
          aria-label="PS-CRM — go to home"
        >
          <div className="navbar-logo" aria-hidden="true">P</div>
          <div className="navbar-title">
            <span>PS-CRM</span>
            <span>Public Service Portal</span>
          </div>
        </button>

        {/* Nav actions */}
        <div className="navbar-actions">
          <button
            className="navbar-btn navbar-btn-outline"
            onClick={() => onNavigate("track")}
          >
            Track Complaint
          </button>
          <button
            className="navbar-btn navbar-btn-filled"
            onClick={() => onNavigate("submit")}
          >
            + Register
          </button>
        </div>

      </div>
    </nav>
  );
}
