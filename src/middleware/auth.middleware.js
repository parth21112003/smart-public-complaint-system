/**
 * api-gateway/src/middleware/auth.middleware.js
 *
 * Optional JWT verification middleware.
 *
 * If JWT_SECRET is set in .env:
 *   • Requests with a valid Bearer token get req.user populated.
 *   • Requests without a token are still allowed (public complaints).
 *
 * If JWT_SECRET is NOT set:
 *   • Auth check is skipped entirely.
 *
 * This design lets the system work in both authenticated and
 * public (unauthenticated) modes without code changes.
 */

const jwt = require("jsonwebtoken");

/**
 * optionalAuth — attach user to req if a valid token is present.
 * Never blocks a request — just enriches it.
 */
const optionalAuth = (req, _res, next) => {
  const secret = process.env.JWT_SECRET;

  // If no secret configured, skip auth entirely
  if (!secret) return next();

  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) return next();

  const token = authHeader.slice(7); // strip "Bearer "

  try {
    req.user = jwt.verify(token, secret);
  } catch {
    // Invalid token — treat as anonymous (do not block)
    req.user = null;
  }

  next();
};

/**
 * requireAuth — blocks request if no valid JWT is present.
 * Use this on admin-only routes.
 */
const requireAuth = (req, res, next) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res.status(500).json({ success: false, error: "Auth not configured." });
  }

  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, error: "Authorization token required." });
  }

  try {
    req.user = jwt.verify(authHeader.slice(7), secret);
    next();
  } catch {
    return res.status(401).json({ success: false, error: "Invalid or expired token." });
  }
};

module.exports = { optionalAuth, requireAuth };
