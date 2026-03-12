/**
 * complaint-service/src/utils/logger.js
 *
 * Structured logger for the complaint processing service.
 */

const winston = require("winston");

const { combine, timestamp, printf, colorize } = winston.format;

const lineFormat = printf(({ level, message, timestamp: ts }) => {
  return `[${ts}] ${level.toUpperCase().padEnd(5)} ${message}`;
});

const winstonLogger = winston.createLogger({
  level: "info",
  format: combine(timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), lineFormat),
  transports: [
    new winston.transports.Console({ format: combine(colorize(), lineFormat) }),
    new winston.transports.File({ filename: "logs/complaint-service.log", maxsize: 5_000_000 }),
  ],
});

module.exports = {
  info:  (msg) => winstonLogger.info(msg),
  warn:  (msg) => winstonLogger.warn(msg),
  error: (msg) => winstonLogger.error(msg),
};
