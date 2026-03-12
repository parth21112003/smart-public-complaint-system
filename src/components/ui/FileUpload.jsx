/**
 * components/ui/FileUpload.jsx
 *
 * Drag-and-drop file upload zone.
 * Handles both photo and video upload types.
 *
 * Props:
 *   type     — "photo" | "video"
 *   file     — currently selected File object (or null)
 *   onChange — (File | null) => void
 *   error    — string | null  — validation error to display
 */

import { useRef, useState, useCallback } from "react";
import { formatFileSize } from "@/utils/helpers.js";
import API_CONFIG from "@/config/api.js";
import "./FileUpload.css";

const { FILE_LIMITS } = API_CONFIG;

const TYPE_META = {
  photo: {
    accept: ".jpg,.jpeg,.png",
    maxMB:  FILE_LIMITS.IMAGE_MAX_MB,
    icon:   "🖼️",
    label:  "Photo",
    hint:   `JPG, JPEG, PNG — max ${FILE_LIMITS.IMAGE_MAX_MB} MB`,
  },
  video: {
    accept: ".mp4",
    maxMB:  FILE_LIMITS.VIDEO_MAX_MB,
    icon:   "🎬",
    label:  "Video",
    hint:   `MP4 only — max ${FILE_LIMITS.VIDEO_MAX_MB} MB`,
  },
};

export default function FileUpload({ type, file, onChange, error }) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef();
  const meta = TYPE_META[type];

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragOver(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) onChange(dropped);
    },
    [onChange]
  );

  return (
    <div className="file-upload-wrapper">
      {!file ? (
        <div
          className={`upload-zone ${dragOver ? "drag-over" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          aria-label={`Upload ${meta.label}`}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept={meta.accept}
            aria-label={`${meta.label} file input`}
            onChange={(e) => e.target.files[0] && onChange(e.target.files[0])}
          />
          <div className="upload-icon" aria-hidden="true">{meta.icon}</div>
          <div className="upload-label">
            Click or drag to upload {meta.label.toLowerCase()}
          </div>
          <div className="upload-hint">{meta.hint}</div>
        </div>
      ) : (
        <div className="upload-preview">
          <span className="upload-preview-icon" aria-hidden="true">{meta.icon}</span>
          <span className="upload-preview-name">{file.name}</span>
          <span className="upload-preview-size">{formatFileSize(file.size)}</span>
          <button
            type="button"
            className="upload-remove"
            onClick={() => onChange(null)}
            aria-label={`Remove ${meta.label.toLowerCase()}`}
          >
            ✕
          </button>
        </div>
      )}

      {error && (
        <div className="field-error" role="alert">⚠ {error}</div>
      )}
    </div>
  );
}
