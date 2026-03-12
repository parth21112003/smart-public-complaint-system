/**
 * complaint-service/src/controllers/complaint.controller.js
 *
 * Orchestrates the full complaint processing pipeline:
 *   1. Generate unique complaint ID
 *   2. Run AI analysis (category, department, priority)
 *   3. Assemble final structured complaint
 *   4. Store in-memory (replace with DB call in production)
 *   5. Return structured response
 */

const generateComplaintId      = require("../utils/complaintIdGenerator");
const openrouterClient         = require("../ai/openrouter.client");
const categorizationService    = require("../services/categorization.service");
const departmentService        = require("../services/department.service");
const priorityService          = require("../services/priority.service");
const logger                   = require("../utils/logger");

// In-memory store — replace with a database (PostgreSQL, MongoDB, etc.) in production
const complaintStore = new Map();

const complaintController = {
  /**
   * POST /process-complaint
   *
   * Receives raw complaint data from the API Gateway,
   * enriches it with AI analysis, and returns a structured result.
   */
  process: async (req, res) => {
    const { name, phone, location, description, category, photo } = req.body;

    // Basic guard — description is the minimum we need for AI analysis
    if (!description) {
      return res.status(400).json({ success: false, error: "description is required" });
    }

    try {
      logger.info(`Processing complaint from: ${name || "anonymous"} — "${description.slice(0, 60)}..."`);

      // ── Step 1: Generate complaint ID ────────────────────────────
      const complaint_id = generateComplaintId();

      // ── Step 2: AI analysis ──────────────────────────────────────
      let aiResult;
      try {
        aiResult = await openrouterClient.analyze({ description, category, photo });
        logger.info(`AI result: category=${aiResult.category}, dept=${aiResult.department}, priority=${aiResult.priority}`);
      } catch (aiErr) {
        // AI timed out or failed — fall back to rule-based logic
        logger.warn(`AI analysis failed (${aiErr.message}), using fallback rules`);
        aiResult = {
          category:   categorizationService.fallback(description, category),
          department: departmentService.fallback(description, category),
          priority:   priorityService.fallback(description),
          ai_used:    false,
        };
      }

      // ── Step 3: Build structured complaint ───────────────────────
      const structuredComplaint = {
        complaint_id,
        name:        name       || "Anonymous",
        phone:       phone      || "N/A",
        location:    location   || "N/A",
        description,
        image:       photo      || null,
        // AI-determined fields (override whatever the user said)
        category:    aiResult.category,
        department:  aiResult.department,
        priority:    aiResult.priority,
        // Metadata
        ai_used:     aiResult.ai_used !== false,
        original_category: category || null,   // track what user originally said
        status:      "Received",
        created_at:  new Date().toISOString(),
      };

      // ── Step 4: Persist ──────────────────────────────────────────
      // Store in memory — swap this out for your database write:
      //   await ComplaintModel.create(structuredComplaint)
      complaintStore.set(complaint_id, structuredComplaint);
      logger.info(`Complaint stored: ${complaint_id}`);

      // ── Step 5: Respond ──────────────────────────────────────────
      return res.status(200).json({
        success: true,
        data:    structuredComplaint,
        // Also expose at top level for frontend compatibility
        complaint_id,
        status:  "success",
        message: "Complaint processed successfully",
      });

    } catch (err) {
      logger.error(`process() error: ${err.message}`);
      return res.status(500).json({ success: false, error: "Failed to process complaint" });
    }
  },

  /**
   * GET /complaints/:id
   *
   * Retrieve a previously processed complaint by ID.
   */
  getById: (req, res) => {
    const { id } = req.params;
    const complaint = complaintStore.get(id.toUpperCase());

    if (!complaint) {
      return res.status(404).json({ success: false, error: `Complaint ${id} not found.` });
    }

    return res.status(200).json({ success: true, data: complaint });
  },
};

module.exports = complaintController;
