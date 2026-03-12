/**
 * api-gateway/src/server.js
 *
 * Entry point for the PS-CRM API Gateway.
 *
 * Responsibilities:
 *  • Bootstrap Express
 *  • Register global middleware (CORS, JSON parsing, logging)
 *  • Mount complaint routes under /api/complaints
 *  • Start listening on configured port
 */

require("dotenv").config();
const express = require("express");
const cors    = require("cors");
const logger  = require("./middleware/logger");

const complaintRoutes = require("./routes/complaint.routes");

const app  = express();
const PORT = process.env.API_GATEWAY_PORT || 4000;

// ── CORS ─────────────────────────────────────────────────────────
const allowedOrigins = ("http://127.0.0.1:5500")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. curl, Postman) or matching origins
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: origin ${origin} not allowed`));
      }
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ── Body parsing ─────────────────────────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ── Request logging ───────────────────────────────────────────────
app.use(logger.requestLogger);

// ── Health check ─────────────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ success: true, service: "api-gateway", status: "ok" });
});

// ── Routes ────────────────────────────────────────────────────────
app.use("/api/complaints", complaintRoutes);

// ── 404 handler ───────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route not found" });
});

// ── Global error handler ──────────────────────────────────────────
app.use((err, _req, res, _next) => {
  logger.error(`Unhandled error: ${err.message}`);
  res.status(500).json({ success: false, error: "Internal server error" });
});

// ── Start ─────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  API Gateway running on http://localhost:${PORT}`);
  console.log(`    Forwarding complaints to: ${process.env.COMPLAINT_SERVICE_URL || "http://localhost:5000"}`);
});
