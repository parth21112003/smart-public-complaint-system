/**
 * utils/helpers.js
 *
 * Miscellaneous pure helper functions shared across the app.
 */

/**
 * Format a file size in bytes to a human-readable string.
 * @param {number} bytes
 * @returns {string}  e.g. "3.2 MB" or "450 KB"
 */
export function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Format an ISO date string to a localised, human-readable date.
 * Falls back to the raw string if parsing fails.
 * @param {string} dateStr
 * @returns {string}  e.g. "5 March 2026"
 */
export function formatDate(dateStr) {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

/**
 * Copy a string to the system clipboard.
 * Returns a Promise that resolves to true on success, false on failure.
 * @param {string} text
 * @returns {Promise<boolean>}
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
