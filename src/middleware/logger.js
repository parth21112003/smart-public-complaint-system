/**
 * api-gateway/src/middleware/logger.js
 *
 * Lightweight structured logger using winston.
 * Exports:
 *  • logger.requestLogger — Express middleware (logs method, path, status, ms)
 *  • logger.info(msg)
 *  • logger.warn(msg)
 *  • logger.error(msg)
 */

const winston = require("winston");

const { combine, timestamp, printf, colorize } = winston.format;

// Pretty one-line format: [2024-01-15 10:30:00] INFO  Complaint submitted
const lineFormat = printf(({ level, message, timestamp: ts }) => {
  return `[${ts}] ${level.toUpperCase().padEnd(5)} ${message}`;
});

const winstonLogger = winston.createLogger({
  level: "info",
  format: combine(timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), lineFormat),
  transports: [
    new winston.transports.Console({ format: combine(colorize(), lineFormat) }),
    new winston.transports.File({ filename: "logs/gateway.log", maxsize: 5_000_000 }),
  ],
});

// Express request-logging middleware
const requestLogger = (req, _res, next) => {
  winstonLogger.info(`${req.method} ${req.originalUrl} — from ${req.ip}`);
  next();
};

module.exports = {
  requestLogger,
  info:  (msg) => winstonLogger.info(msg),
  warn:  (msg) => winstonLogger.warn(msg),
  error: (msg) => winstonLogger.error(msg),
};
