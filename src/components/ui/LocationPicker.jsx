/**
 * components/ui/LocationPicker.jsx
 *
 * Dual-mode location input: manual text OR live GPS.
 *
 * Props:
 *   value    — { text: string, lat: number|null, lng: number|null }
 *   onChange — (locationObject) => void
 *   error    — string | null
 */

import { useState } from "react";
import "./LocationPicker.css";

export default function LocationPicker({ value, onChange, error }) {
  const [mode,     setMode]     = useState("manual"); // "manual" | "gps"
  const [gpsState, setGpsState] = useState("idle");   // "idle" | "detecting" | "found" | "error"
  const [gpsError, setGpsError] = useState("");

  const switchMode = (m) => {
    setMode(m);
    onChange({ text: "", lat: null, lng: null });
    setGpsState("idle");
    if (m === "gps") requestGPS();
  };

  const requestGPS = () => {
    if (!navigator.geolocation) {
      setGpsState("error");
      setGpsError("Geolocation is not supported by your browser.");
      return;
    }
    setGpsState("detecting");
    setGpsError("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const { latitude: lat, longitude: lng } = coords;
        onChange({ text: `${lat.toFixed(6)}, ${lng.toFixed(6)}`, lat, lng });
        setGpsState("found");
      },
      (err) => {
        setGpsState("error");
        const msgs = {
          1: "Location permission denied. Please allow access.",
          2: "Unable to determine position. Try manual entry.",
          3: "Location request timed out. Try again.",
        };
        setGpsError(msgs[err.code] || "GPS error. Try manual entry.");
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  };

  return (
    <div className="location-picker">
      {/* Mode toggle */}
      <div className="location-tabs" role="tablist" aria-label="Location input method">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "manual"}
          className={`location-tab ${mode === "manual" ? "active" : ""}`}
          onClick={() => switchMode("manual")}
        >
          ✏️ Manual Entry
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "gps"}
          className={`location-tab ${mode === "gps" ? "active" : ""}`}
          onClick={() => switchMode("gps")}
        >
          📍 Use GPS
        </button>
      </div>

      {/* Manual input */}
      {mode === "manual" && (
        <input
          type="text"
          placeholder="E.g., Sector 12, MG Road, near water tower"
          value={value?.text || ""}
          onChange={(e) => onChange({ text: e.target.value, lat: null, lng: null })}
          className={error ? "error-field" : ""}
          aria-label="Location address"
          aria-invalid={!!error}
        />
      )}

      {/* GPS states */}
      {mode === "gps" && (
        <div>
          {gpsState === "idle" && (
            <button
              type="button"
              className="btn btn-outline btn-full"
              onClick={requestGPS}
            >
              📍 Detect My Location
            </button>
          )}

          {gpsState === "detecting" && (
            <div className="gps-status">
              <div className="gps-dot detecting" />
              <span className="gps-status-text detecting">
                Detecting your location…
              </span>
            </div>
          )}

          {gpsState === "found" && (
            <div className="gps-status">
              <div className="gps-dot found" />
              <span className="gps-status-text found">
                📍 {value?.text || "Location captured"}
              </span>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ marginLeft: "auto", padding: "4px 10px", fontSize: 12 }}
                onClick={requestGPS}
              >
                Refresh
              </button>
            </div>
          )}

          {gpsState === "error" && (
            <div>
              <div className="alert alert-error" style={{ marginBottom: 8 }}>
                {gpsError}
              </div>
              <button
                type="button"
                className="btn btn-outline btn-full"
                onClick={requestGPS}
              >
                Retry GPS
              </button>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="field-error" role="alert" style={{ marginTop: 6 }}>
          ⚠ {error}
        </div>
      )}
    </div>
  );
}
