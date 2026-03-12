/**
 * api-gateway/src/routes/complaint.routes.js
 *
 * Defines routes for complaint submission.
 *
 * Pipeline per request:
 *   1. rateLimiter     — throttle abusive callers
 *   2. auth.middleware — optional JWT check
 *   3. multer upload   — parse multipart/form-data + store photo
 *   4. validate        — check required fields
 *   5. controller      — forward to complaint-service
 */

const express    = require("express");
const router     = express.Router();
const multer     = require("multer");
const path       = require("path");

const rateLimiter          = require("../middleware/rateLimiter");
const { optionalAuth }     = require("../middleware/auth.middleware");
const { validateComplaint} = require("../middleware/validate.middleware");
const complaintController  = require("../controllers/complaint.controller");

// ── Multer config — store uploaded images in /tmp/uploads ────────
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, "/tmp/uploads"),
  filename:    (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/i;
    if (allowed.test(path.extname(file.originalname)) && allowed.test(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, JPG, PNG and WEBP images are allowed"));
    }
  },
});

// Ensure upload directory exists
const fs = require("fs");
if (!fs.existsSync("/tmp/uploads")) fs.mkdirSync("/tmp/uploads", { recursive: true });

// ── POST /api/complaints ──────────────────────────────────────────
router.post(
  "/",
  rateLimiter,
  optionalAuth,
  upload.single("photo"),          // parse multipart, file field name = "photo"
  validateComplaint,               // validate text fields
  complaintController.submit       // forward to complaint-service
);

// ── GET /api/complaints/:id  (pass-through tracking) ─────────────
router.get("/:id", optionalAuth, complaintController.track);

module.exports = router;
