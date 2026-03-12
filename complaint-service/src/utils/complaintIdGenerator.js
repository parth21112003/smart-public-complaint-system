/**
 * complaint-service/src/utils/complaintIdGenerator.js
 *
 * Generates a unique, human-readable complaint ID.
 *
 * Format: CMP-XXXXXX
 * Where X is a 6-digit number derived from timestamp + random salt.
 *
 * Example: CMP-102938
 *
 * In production, use a database sequence or UUID to guarantee
 * uniqueness across restarts. This implementation is safe for
 * low-to-medium volume single-instance deployments.
 */

const generateComplaintId = () => {
  // Combine last 4 digits of timestamp with 2 random digits
  const timestamp  = Date.now().toString().slice(-4);
  const random     = Math.floor(Math.random() * 100).toString().padStart(2, "0");
  const suffix     = (timestamp + random).slice(-6).padStart(6, "0");

  return `CMP-${suffix}`;
};

module.exports = generateComplaintId;
