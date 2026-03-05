/**
 * services/api.js
 *
 * Centralised API service — all network calls live here.
 *
 * ── How it works ────────────────────────────────────────────────
 *  • When USE_MOCK_API = true  → returns local mock data (no fetch)
 *  • When USE_MOCK_API = false → hits the real REST backend
 *
 * ── Adding new endpoints ────────────────────────────────────────
 *  1. Add the path to src/config/api.js  →  ENDPOINTS
 *  2. Add a new method in ApiService below
 *  3. Import and call it from your page/component
 * ────────────────────────────────────────────────────────────────
 */

import API_CONFIG from "@/config/api.js";

const { BASE_API_URL, ENDPOINTS, USE_MOCK_API } = API_CONFIG;

// ── Mock data ────────────────────────────────────────────────────
const MOCK_COMPLAINTS = {
  CMP10234: {
    complaint_id:      "CMP10234",
    status:            "In Progress",
    department:        "Water Department",
    assigned_officer:  "Rajesh Sharma",
    last_update:       "Inspection scheduled for tomorrow between 10 AM – 12 PM",
    created_at:        "2026-03-01",
  },
};

const MOCK_DEPARTMENTS = [
  "Roads & Infrastructure",
  "Water Department",
  "Electricity Board",
  "Sanitation",
];

const MOCK_STATUSES = ["Received", "Under Review", "In Progress", "Resolved"];

// ── Service ──────────────────────────────────────────────────────
const ApiService = {
  /**
   * Submit a new complaint.
   *
   * @param   {FormData} formData  multipart/form-data (fields + optional files)
   * @returns {Promise<{ status: string, complaint_id: string, message: string }>}
   * @throws  {Error} on network failure or non-2xx HTTP response
   */
  submitComplaint: async (formData) => {
    if (USE_MOCK_API) {
      // Simulate network latency
      await new Promise((r) => setTimeout(r, 1800));
      const id = "CMP" + Math.floor(10000 + Math.random() * 90000);
      return {
        status:       "success",
        complaint_id: id,
        message:      "Complaint submitted successfully",
      };
    }

    const res = await fetch(`${BASE_API_URL}${ENDPOINTS.SUBMIT_COMPLAINT}`, {
      method: "POST",
      body: formData,
      // ⚠️ Do NOT set Content-Type here — the browser sets it automatically
      //    with the correct multipart boundary string.
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Server error: ${res.status}`);
    }
    return res.json();
  },

  /**
   * Fetch the current status of an existing complaint.
   *
   * @param   {string} complaintId  e.g. "CMP10234"
   * @returns {Promise<{
   *   complaint_id: string,
   *   status: string,
   *   department: string,
   *   assigned_officer: string,
   *   last_update: string,
   *   created_at: string
   * }>}
   * @throws  {Error} with .code === "NOT_FOUND" when complaint does not exist
   */
  trackComplaint: async (complaintId) => {
    if (USE_MOCK_API) {
      await new Promise((r) => setTimeout(r, 1200));

      const id = complaintId.trim().toUpperCase();

      // Return seeded mock data for the demo complaint
      if (MOCK_COMPLAINTS[id]) return MOCK_COMPLAINTS[id];

      // Generate a plausible response for any properly-formatted ID
      if (/^CMP\d{5}$/.test(id)) {
        return {
          complaint_id:     id,
          status:           MOCK_STATUSES[Math.floor(Math.random() * MOCK_STATUSES.length)],
          department:       MOCK_DEPARTMENTS[Math.floor(Math.random() * MOCK_DEPARTMENTS.length)],
          assigned_officer: "Officer on Duty",
          last_update:      "Complaint received and logged",
          created_at:       new Date().toISOString().split("T")[0],
        };
      }

      // Not found
      const error = new Error("Complaint ID not found");
      error.code  = "NOT_FOUND";
      throw error;
    }

    const res = await fetch(`${BASE_API_URL}${ENDPOINTS.TRACK_COMPLAINT(complaintId)}`);

    if (res.status === 404) {
      const error = new Error("Complaint ID not found");
      error.code  = "NOT_FOUND";
      throw error;
    }
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Server error: ${res.status}`);
    }
    return res.json();
  },
};

export default ApiService;
