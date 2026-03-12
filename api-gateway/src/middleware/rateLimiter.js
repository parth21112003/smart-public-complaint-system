/**
 * api-gateway/src/middleware/rateLimiter.js
 *
 * Protects the gateway from abuse using express-rate-limit.
 *
 * Defaults (configurable via .env):
 *  • 100 requests per 15-minute window per IP
 *  • Returns 429 Too Many Requests when exceeded
 */

const rateLimit = require("express-rate-limit");

const windowMinutes  = parseInt(process.env.RATE_LIMIT_WINDOW_MINUTES || "15", 10);
const maxRequests    = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS   || "100", 10);

const rateLimiter = rateLimit({
  windowMs: windowMinutes * 60 * 1000,
  max:      maxRequests,
  standardHeaders: true,   // Return rate limit info in RateLimit-* headers
  legacyHeaders:   false,

  // Custom response for rate-limited requests
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error:   `Too many requests. Please wait ${windowMinutes} minutes before trying again.`,
    });
  },

  // Use IP address as key (works behind most proxies)
  keyGenerator: (req) => req.ip,
});

module.exports = rateLimiter;
