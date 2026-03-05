/**
 * utils/validators.js
 *
 * Pure validation functions — no React dependencies.
 * Each function returns a string error message, or null if valid.
 * Easily unit-testable in isolation.
 */

import API_CONFIG from "@/config/api.js";

const { FILE_LIMITS } = API_CONFIG;

const Validators = {
  /** Full name: minimum 3 characters */
  name: (value) =>
    !value || value.trim().length < 3
      ? "Name must be at least 3 characters"
      : null,

  /** Phone: exactly 10 numeric digits */
  phone: (value) => {
    if (!value) return "Phone number is required";
    const digits = value.replace(/\D/g, "");
    if (digits.length !== 10) return "Phone must be exactly 10 digits";
    return null;
  },

  /** Location: non-empty string (manual or GPS coordinates) */
  location: (value) =>
    !value || value.trim().length < 2
      ? "Please enter a location or use GPS"
      : null,

  /** Category: must be a non-empty selection */
  category: (value) =>
    !value ? "Please select a complaint category" : null,

  /** Description: minimum 10 characters */
  description: (value) =>
    !value || value.trim().length < 10
      ? "Description must be at least 10 characters"
      : null,

  /** Photo: optional, but if present must be correct type and under 5 MB */
  photo: (file) => {
    if (!file) return null;
    if (!FILE_LIMITS.ALLOWED_IMAGE_TYPES.includes(file.type))
      return "Only JPG / JPEG / PNG images are allowed";
    if (file.size > FILE_LIMITS.IMAGE_MAX_MB * 1024 * 1024)
      return `Image must be under ${FILE_LIMITS.IMAGE_MAX_MB} MB`;
    return null;
  },

  /** Video: optional, but if present must be MP4 and under 20 MB */
  video: (file) => {
    if (!file) return null;
    if (!FILE_LIMITS.ALLOWED_VIDEO_TYPES.includes(file.type))
      return "Only MP4 videos are allowed";
    if (file.size > FILE_LIMITS.VIDEO_MAX_MB * 1024 * 1024)
      return `Video must be under ${FILE_LIMITS.VIDEO_MAX_MB} MB`;
    return null;
  },
};

export default Validators;
