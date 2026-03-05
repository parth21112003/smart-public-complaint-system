/**
 * pages/SubmitComplaint.jsx
 *
 * Wraps ComplaintForm in a card layout.
 *
 * Props:
 *   onSuccess(complaintId) — forwarded to ComplaintForm
 *   onNavigate(page)       — navigation callback
 */

import ComplaintForm from "@/components/complaint/ComplaintForm.jsx";

export default function SubmitComplaintPage({ onSuccess, onNavigate }) {
  return (
    <div className="page" style={{ maxWidth: 700 }}>

      <button
        className="btn btn-ghost"
        style={{ padding: "6px 12px", fontSize: 13, marginBottom: 16 }}
        onClick={() => onNavigate("home")}
        aria-label="Back to home"
      >
        ← Back
      </button>

      <div className="card">
        <div className="card-header">
          <div className="section-subtitle">Step 1 of 1</div>
          <h1 className="section-title" style={{ marginTop: 6 }}>
            Register Your Complaint
          </h1>
          <p style={{ fontSize: 14, color: "var(--text-muted)", marginTop: 6 }}>
            Fill in the details below. Fields marked{" "}
            <span style={{ color: "var(--error)" }}>*</span> are required.
          </p>
        </div>
        <div className="card-body">
          <ComplaintForm onSuccess={onSuccess} />
        </div>
      </div>

    </div>
  );
}
