/**
 * components/complaint/ComplaintForm.jsx
 *
 * Renders the complaint submission form.
 * All business logic (state, validation, submission) lives in
 * hooks/useComplaintForm.js — this component is purely presentational.
 *
 * Props:
 *   onSuccess(complaintId) — called after a successful API response
 */

import { useComplaintForm }  from "@/hooks/useComplaintForm.js";
import FileUpload            from "@/components/ui/FileUpload.jsx";
import LocationPicker        from "@/components/ui/LocationPicker.jsx";
import { CATEGORIES }        from "@/constants/index.js";
import "./ComplaintForm.css";

export default function ComplaintForm({ onSuccess }) {
  const {
    fields, location, photo, video, errors, apiError, loading,
    setField, handleLocationChange, handlePhotoChange, handleVideoChange, handleSubmit,
  } = useComplaintForm(onSuccess);

  const charCount = fields.description.length;

  return (
    <div className="complaint-form">
      {/* ── API-level error ── */}
      {apiError && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: 24 }}>
          <span>⚠️</span>
          <span>{apiError}</span>
        </div>
      )}

      {/* ── Section 1: Personal Information ── */}
      <div className="form-section">
        <div className="form-section-title">Personal Information</div>

        <div className="form-row">
          {/* Name */}
          <div className="form-group">
            <label htmlFor="c-name">
              Full Name <span className="required">*</span>
            </label>
            <input
              id="c-name"
              type="text"
              placeholder="E.g., Ravi Kumar"
              value={fields.name}
              onChange={(e) => setField("name", e.target.value)}
              className={errors.name ? "error-field" : ""}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "err-name" : undefined}
              disabled={loading}
            />
            {errors.name && (
              <div id="err-name" className="field-error" role="alert">
                ⚠ {errors.name}
              </div>
            )}
          </div>

          {/* Phone */}
          <div className="form-group">
            <label htmlFor="c-phone">
              Phone Number{" "}
              {fields.anonymous
                ? <span className="optional">(skipped — anonymous)</span>
                : <span className="required">*</span>
              }
            </label>
            <input
              id="c-phone"
              type="tel"
              placeholder="10-digit mobile number"
              value={fields.phone}
              onChange={(e) => setField("phone", e.target.value)}
              className={errors.phone ? "error-field" : ""}
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? "err-phone" : undefined}
              disabled={loading || fields.anonymous}
              maxLength={10}
            />
            {errors.phone && (
              <div id="err-phone" className="field-error" role="alert">
                ⚠ {errors.phone}
              </div>
            )}
          </div>
        </div>

        {/* Anonymous checkbox */}
        <div className="form-group">
          <label className="checkbox-label" htmlFor="c-anon">
            <input
              id="c-anon"
              type="checkbox"
              checked={fields.anonymous}
              onChange={(e) => setField("anonymous", e.target.checked)}
              disabled={loading}
            />
            Submit anonymously — your identity will not be recorded
          </label>
        </div>
      </div>

      {/* ── Section 2: Complaint Details ── */}
      <div className="form-section">
        <div className="form-section-title">Complaint Details</div>

        {/* Category */}
        <div className="form-group">
          <label htmlFor="c-category">
            Category <span className="required">*</span>
          </label>
          <select
            id="c-category"
            value={fields.category}
            onChange={(e) => setField("category", e.target.value)}
            className={errors.category ? "error-field" : ""}
            aria-invalid={!!errors.category}
            disabled={loading}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          {errors.category && (
            <div className="field-error" role="alert">⚠ {errors.category}</div>
          )}
        </div>

        {/* Description */}
        <div className="form-group">
          <label htmlFor="c-desc">
            Description <span className="required">*</span>
          </label>
          <textarea
            id="c-desc"
            placeholder="Describe the problem in detail — what happened, when it started, how it is affecting you…"
            value={fields.description}
            onChange={(e) => setField("description", e.target.value)}
            className={errors.description ? "error-field" : ""}
            aria-invalid={!!errors.description}
            disabled={loading}
            rows={5}
          />
          <div className="desc-footer">
            {errors.description
              ? <div className="field-error" role="alert">⚠ {errors.description}</div>
              : <span className="field-hint">Minimum 10 characters</span>
            }
            <span className="field-hint char-count">{charCount} chars</span>
          </div>
        </div>
      </div>

      {/* ── Section 3: Location ── */}
      <div className="form-section">
        <div className="form-section-title">Location</div>
        <div className="form-group">
          <label>
            Location <span className="required">*</span>
          </label>
          <LocationPicker
            value={location}
            onChange={handleLocationChange}
            error={errors.location}
          />
        </div>
      </div>

      {/* ── Section 4: Attachments ── */}
      <div className="form-section">
        <div className="form-section-title">
          Attachments
          <span className="optional-note"> — optional</span>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>
              Photo <span className="optional">(JPG/PNG, max 5 MB)</span>
            </label>
            <FileUpload
              type="photo"
              file={photo}
              onChange={handlePhotoChange}
              error={errors.photo}
            />
          </div>
          <div className="form-group">
            <label>
              Video <span className="optional">(MP4, max 20 MB)</span>
            </label>
            <FileUpload
              type="video"
              file={video}
              onChange={handleVideoChange}
              error={errors.video}
            />
          </div>
        </div>
      </div>

      {/* ── Submit ── */}
      <div className="submit-footer">
        <div className="submit-note">🔒 Your data is encrypted and handled securely</div>
        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={handleSubmit}
          disabled={loading}
          aria-busy={loading}
        >
          {loading
            ? <><div className="spinner" aria-hidden="true" /> Submitting…</>
            : <>Submit Complaint →</>
          }
        </button>
      </div>
    </div>
  );
}
