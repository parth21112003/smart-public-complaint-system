/**
 * config/api.js
 *
 * ─────────────────────────────────────────────────────────────
 *  SINGLE SOURCE OF TRUTH for all API configuration.
 *
 *  ✅ To connect your backend:
 *     1. Set BASE_API_URL to your server (or use env var)
 *     2. Set USE_MOCK_API to false
 * ─────────────────────────────────────────────────────────────
 */

const API_CONFIG = {
  /**
   * Base URL for all backend API calls.
   * In production, load this from an environment variable:
   *   BASE_API_URL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
   */
  BASE_API_URL: "https://api.ps-crm.gov.in",

  /** REST endpoint paths */
  ENDPOINTS: {
    SUBMIT_COMPLAINT: "/api/complaints",
    TRACK_COMPLAINT:  (id) => `/api/complaints/${id}`,
  },

  /**
   * When true, all API calls return hardcoded mock responses.
   * No network requests are made — safe for local development.
   * Set to false when a real backend is available.
   */
  USE_MOCK_API: true,

  /** File upload size and type constraints */
  FILE_LIMITS: {
    IMAGE_MAX_MB:         5,
    VIDEO_MAX_MB:         20,
    ALLOWED_IMAGE_TYPES:  ["image/jpeg", "image/jpg", "image/png"],
    ALLOWED_VIDEO_TYPES:  ["video/mp4"],
  },
};

export default API_CONFIG;
