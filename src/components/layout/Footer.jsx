/**
 * components/layout/Footer.jsx
 */

import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <span>PS-CRM — Public Service Complaint Management System</span>
      <span className="footer-dot" aria-hidden="true">·</span>
      <span>Citizen Portal</span>
      <span className="footer-dot" aria-hidden="true">·</span>
      <span>{new Date().getFullYear()}</span>
    </footer>
  );
}
