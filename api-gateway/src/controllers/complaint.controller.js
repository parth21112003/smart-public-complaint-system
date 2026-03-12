/**
 * api-gateway/src/controllers/complaint.controller.js
 *
 * Thin controller — delegates to forwardService.
 * Keeps routes and business logic separated.
 */

const forwardService = require("../services/forward.service");
const logger         = require("../middleware/logger");

const complaintController = {
  /**
   * Handle POST /api/complaints
   * Receives validated multipart request, forwards to complaint-service.
   */
  submit: async (req, res) => {
    try {
      logger.info(`New complaint submission from ${req.ip}`);

      // Build payload — text fields come from req.body, file from req.file
      const payload = {
        name:        req.body.name,
        phone:       req.body.phone,
        location:    req.body.location,
        category:    req.body.category  || null,  // may be missing or wrong
        description: req.body.description,
        photo:       req.file ? req.file.path : null, // local disk path
      };

      const result = await forwardService.forwardComplaint(payload);

      return res.status(200).json({
        success:      true,
        status:       "success",
        complaint_id: result.complaint_id,
        message:      "Complaint submitted successfully",
        data:         result,
      });

    } catch (err) {
      logger.error(`submit() error: ${err.message}`);

      // Distinguish service-level errors from gateway errors
      if (err.isServiceError) {
        return res.status(502).json({
          success: false,
          error:   "Complaint processing service unavailable. Please try again.",
        });
      }

      return res.status(500).json({
        success: false,
        error:   "An unexpected error occurred while submitting your complaint.",
      });
    }
  },

  /**
   * Handle GET /api/complaints/:id
   * Pass-through proxy to complaint-service tracking endpoint.
   */
  track: async (req, res) => {
    try {
      const { id } = req.params;
      logger.info(`Track complaint: ${id}`);

      const result = await forwardService.trackComplaint(id);

      return res.status(200).json({ success: true, data: result });
    } catch (err) {
      logger.error(`track() error: ${err.message}`);

      if (err.status === 404) {
        return res.status(404).json({ success: false, error: "Complaint not found." });
      }
      return res.status(502).json({ success: false, error: "Service unavailable." });
    }
  },
};

module.exports = complaintController;
