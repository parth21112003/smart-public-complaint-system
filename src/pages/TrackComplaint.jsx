/**
 * pages/TrackComplaint.jsx
 *
 * Allows citizens to look up an existing complaint by ID.
 * Search logic lives in hooks/useTrackComplaint.js.
 *
 * Props:
 *   initialId  — optional pre-filled ID (passed from SuccessPage)
 *   onNavigate — navigation callback
 */

import { useState, useEffect } from "react";
import { useTrackComplaint }   from "@/hooks/useTrackComplaint.js";
import StatusTimeline          from "@/components/tracking/StatusTimeline.jsx";
import { STATUS_COLORS }       from "@/constants/index.js";
import { formatDate }          from "@/utils/helpers.js";
import "./TrackComplaint.css";

export default function TrackComplaintPage({ initialId, onNavigate }) {
  const [inputId, setInputId] = useState(initialId || "");
  const { loading, result, error, fieldErr, setFieldErr, search, reset } = useTrackComplaint();

  // Auto-search if navigated from the Success page with an ID
  useEffect(() => {
    if (initialId) search(initialId);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = () => search(inputId);

  const statusStyle = result
    ? (STATUS_COLORS[result.status] || STATUS_COLORS["Received"])
    : null;

  return (
    <div className="page" style={{ maxWidth: 680 }}>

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
          <div className="section-subtitle">Complaint Tracking</div>
          <h1 className="section-title" style={{ marginTop: 6 }}>Track Your Complaint</h1>
          <p style={{ fontSize: 14, color: "var(--text-muted)", marginTop: 6 }}>
            Enter the Complaint ID you received after submission.
          </p>
        </div>
        <div className="card-body">

          {/* ── Search bar ── */}
          <div className="form-group">
            <label htmlFor="track-id">Complaint ID</label>
            <div className="track-search-row">
              <input
                id="track-id"
                type="text"
                placeholder="e.g. CMP10234"
                value={inputId}
                onChange={(e) => {
                  setInputId(e.target.value.toUpperCase());
                  setFieldErr("");
                }}
                className={fieldErr ? "error-field" : ""}
                aria-invalid={!!fieldErr}
                aria-describedby={fieldErr ? "track-field-err" : undefined}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                disabled={loading}
                style={{ textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSearch}
                disabled={loading}
                aria-busy={loading}
              >
                {loading
                  ? <div className="spinner" aria-hidden="true" />
                  : "Search"
                }
              </button>
            </div>
            {fieldErr && (
              <div id="track-field-err" className="field-error" role="alert">
                ⚠ {fieldErr}
              </div>
            )}
            <div className="field-hint">Format: CMP followed by 5 digits</div>
          </div>

          {/* ── API error ── */}
          {error && (
            <div className="alert alert-error" role="alert" style={{ marginTop: 16 }}>
              <span>⚠️</span><span>{error}</span>
            </div>
          )}

          {/* ── Result card ── */}
          {result && (
            <div className="track-result" aria-live="polite">

              {/* Header: ID + dept + status badge */}
              <div className="track-status-header">
                <div>
                  <div className="track-complaint-id">{result.complaint_id}</div>
                  <div className="track-department">{result.department}</div>
                </div>
                <div
                  className="status-badge"
                  style={{ background: statusStyle.bg, color: statusStyle.text }}
                >
                  <div className="status-badge-dot" style={{ background: statusStyle.dot }} />
                  {result.status}
                </div>
              </div>

              {/* Detail grid */}
              <div className="track-grid">
                <div className="track-item">
                  <div className="track-item-label">Assigned Officer</div>
                  <div className="track-item-value">
                    👤 {result.assigned_officer || "Unassigned"}
                  </div>
                </div>
                <div className="track-item">
                  <div className="track-item-label">Date Submitted</div>
                  <div className="track-item-value">
                    📅 {formatDate(result.created_at)}
                  </div>
                </div>
                <div className="track-item track-item-full">
                  <div className="track-item-label">Latest Update</div>
                  <div className="track-item-value" style={{ fontSize: 14 }}>
                    💬 {result.last_update || "Awaiting update"}
                  </div>
                </div>
              </div>

              {/* Progress timeline */}
              <StatusTimeline currentStatus={result.status} />

              {/* Secondary actions */}
              <div className="track-actions">
                <button
                  className="btn btn-outline"
                  onClick={() => { reset(); setInputId(""); }}
                >
                  Track Another
                </button>
                <button
                  className="btn btn-ghost"
                  onClick={() => onNavigate("submit")}
                >
                  Submit New Complaint
                </button>
              </div>

            </div>
          )}

        </div>
      </div>

      {/* Demo hint */}
      {!result && !error && !loading && (
        <div className="track-demo-hint">
          💡 Try{" "}
          <strong
            className="track-demo-link"
            onClick={() => setInputId("CMP10234")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && setInputId("CMP10234")}
          >
            CMP10234
          </strong>{" "}
          to see a demo result
        </div>
      )}

    </div>
  );
}
