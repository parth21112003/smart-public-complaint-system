/**
 * api-gateway/src/services/forward.service.js
 *
 * Handles all HTTP communication between the API Gateway and
 * the Complaint Processing Service.
 *
 * Uses axios with a generous timeout so large image payloads
 * don't cause premature failures.
 */

const axios  = require("axios");
const fs     = require("fs");
const path   = require("path");
const logger = require("../middleware/logger");

const SERVICE_URL = process.env.COMPLAINT_SERVICE_URL || "http://localhost:5000";
const TIMEOUT_MS  = 30_000; // 30 seconds — AI analysis can be slow

const forwardService = {
  /**
   * Forward a validated complaint to the complaint-service.
   *
   * @param {object} payload  — { name, phone, location, category, description, photo }
   *                             photo is a local disk path or null
   * @returns {object}        — processed complaint with complaint_id, department, priority, etc.
   */
  forwardComplaint: async (payload) => {
    try {
      // Convert file path to base64 if an image was uploaded
      let photoBase64 = null;
      if (payload.photo && fs.existsSync(payload.photo)) {
        const fileBuffer = fs.readFileSync(payload.photo);
        const ext        = path.extname(payload.photo).slice(1).toLowerCase();
        const mimeType   = ext === "png" ? "image/png" : "image/jpeg";
        photoBase64      = `data:${mimeType};base64,${fileBuffer.toString("base64")}`;

        logger.info(`Photo attached (${Math.round(fileBuffer.length / 1024)} KB)`);
      }

      const body = {
        name:        payload.name,
        phone:       payload.phone,
        location:    payload.location,
        category:    payload.category,
        description: payload.description,
        photo:       photoBase64,  // base64 data URI or null
      };

      logger.info(`Forwarding complaint to ${SERVICE_URL}/process-complaint`);

      const response = await axios.post(
        `${SERVICE_URL}/process-complaint`,
        body,
        {
          headers:  { "Content-Type": "application/json" },
          timeout:  TIMEOUT_MS,
        }
      );

      // Clean up temp file after successful forwarding
      if (payload.photo && fs.existsSync(payload.photo)) {
        fs.unlinkSync(payload.photo);
      }

      return response.data;

    } catch (err) {
      // Axios network/timeout errors
      if (err.code === "ECONNREFUSED" || err.code === "ECONNRESET") {
        logger.error("Complaint service unreachable (ECONNREFUSED)");
        const e = new Error("Complaint service is offline");
        e.isServiceError = true;
        throw e;
      }

      if (err.code === "ETIMEDOUT" || err.code === "ECONNABORTED") {
        logger.error("Complaint service timed out");
        const e = new Error("Complaint service timed out");
        e.isServiceError = true;
        throw e;
      }

      // HTTP error response from complaint-service
      if (err.response) {
        logger.error(`Complaint service returned ${err.response.status}: ${JSON.stringify(err.response.data)}`);
        const e = new Error(err.response.data?.error || "Complaint service error");
        e.isServiceError = true;
        e.status = err.response.status;
        throw e;
      }

      throw err;
    }
  },

  /**
   * Proxy a complaint tracking request to the complaint-service.
   *
   * @param {string} complaintId  — e.g. "CMP-10234"
   * @returns {object}            — complaint status data
   */
  trackComplaint: async (complaintId) => {
    try {
      const response = await axios.get(
        `${SERVICE_URL}/complaints/${complaintId}`,
        { timeout: TIMEOUT_MS }
      );
      return response.data;
    } catch (err) {
      if (err.response?.status === 404) {
        const e = new Error("Not found");
        e.status = 404;
        throw e;
      }
      throw err;
    }
  },
};

module.exports = forwardService;
