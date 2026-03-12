/**
 * complaint-service/src/server.js
 *
 * Entry point for the PS-CRM Complaint Processing Service.
 *
 * This service receives pre-validated complaints from the API
 * Gateway, runs AI analysis to determine category, department,
 * and priority, then returns a fully structured complaint object.
 */

require("dotenv").config();
const express = require("express");
const cors    = require("cors");

const complaintRoutes = require("./routes/complaint.routes");
const logger          = require("./utils/logger");

const app  = express();
const PORT = process.env.COMPLAINT_SERVICE_PORT || 5000;

// ── Body parsing ─────────────────────────────────────────────────
// Allow large payloads because photo may be base64-encoded
app.use(express.json({ limit: "20mb" }));
app.use(cors());

// ── Health check ─────────────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ success: true, service: "complaint-service", status: "ok" });
});

// ── Routes ────────────────────────────────────────────────────────
app.use("/", complaintRoutes);

// ── 404 ───────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route not found" });
});

// ── Global error handler ──────────────────────────────────────────
app.use((err, _req, res, _next) => {
  logger.error(`Unhandled: ${err.message}`);
  res.status(500).json({ success: false, error: "Internal service error" });
});

// ── Start ─────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  Complaint Processing Service running on http://localhost:${PORT}`);

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey || apiKey === "your_openrouter_api_key_here") {
    console.warn("⚠️   OPENROUTER_API_KEY not set — AI analysis will use fallback rules.");
  } else {
    console.log(`    AI model (text):   ${process.env.OPENROUTER_TEXT_MODEL   || "openai/gpt-4o-mini"}`);
    console.log(`    AI model (vision): ${process.env.OPENROUTER_VISION_MODEL || "google/gemini-pro-vision"}`);
  }
});
