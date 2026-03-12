/**
 * pages/SuccessPage.jsx
 *
 * Shown after a complaint is successfully submitted.
 * Displays the Complaint ID and offers copy + track actions.
 *
 * Props:
 *   complaintId — string returned by the API
 *   onNavigate  — navigation callback
 */

import { useState } from "react";
import { copyToClipboard } from "@/utils/helpers.js";
import "./SuccessPage.css";

export default function SuccessPage({ complaintId, onNavigate }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(complaintId);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="page">
      <div className="success-container">

        {/* Animated checkmark */}
        <div
          className="success-icon-wrap"
          role="img"
          aria-label="Success checkmark"
        >
          ✅
        </div>

        <h1 className="display-heading" style={{ fontSize: 28 }}>
          Complaint Submitted!
        </h1>
        <p className="success-desc">
          Your complaint has been registered and assigned to the relevant department.
          Save your Complaint ID to track progress.
        </p>

        {/* Complaint ID display */}
        <div
          className="complaint-id-display"
          aria-live="polite"
          aria-label={`Your complaint ID is ${complaintId}`}
        >
          <div>
            <div className="complaint-id-label">Complaint ID</div>
            <div className="complaint-id-value">{complaintId}</div>
          </div>
          <button
            className="copy-btn"
            onClick={handleCopy}
            title="Copy to clipboard"
            aria-label={copied ? "Copied!" : "Copy complaint ID to clipboard"}
          >
            {copied ? "✅" : "📋"}
          </button>
        </div>

        {copied && (
          <div className="alert alert-success" style={{ marginBottom: 8 }}>
            Complaint ID copied to clipboard!
          </div>
        )}

        <div className="alert alert-info" style={{ marginTop: 16, textAlign: "left" }}>
          <span>📱</span>
          <span>
            Keep this ID safe. You can use it at any time to track your complaint status.
          </span>
        </div>

        {/* Actions */}
        <div className="success-actions">
          <button
            className="btn btn-primary btn-lg"
            onClick={() => onNavigate("track", complaintId)}
            aria-label="Track this complaint"
          >
            🔍 Track This Complaint
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => onNavigate("submit")}
            aria-label="Submit another complaint"
          >
            + Submit Another
          </button>
        </div>

        <button
          className="btn btn-ghost"
          style={{ marginTop: 16 }}
          onClick={() => onNavigate("home")}
        >
          ← Back to Home
        </button>

      </div>
    </div>
  );
}
