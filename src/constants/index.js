/**
 * constants/index.js
 *
 * All static data used across the application.
 * Centralised here so any change propagates everywhere automatically.
 */

/** Complaint category options for the submission form dropdown */
export const CATEGORIES = [
  { value: "",                 label: "— Select Category —" },
  { value: "Road Damage",      label: "🛣️  Road Damage" },
  { value: "Water Supply",     label: "💧  Water Supply" },
  { value: "Electricity",      label: "⚡  Electricity" },
  { value: "Garbage Collection", label: "🗑️  Garbage Collection" },
  { value: "Street Lights",    label: "💡  Street Lights" },
  { value: "Drainage",         label: "🌊  Drainage" },
  { value: "Public Safety",    label: "🚨  Public Safety" },
  { value: "Other",            label: "📋  Other" },
];

/**
 * Colour tokens for each complaint status.
 * Used by the Track page status badge.
 */
export const STATUS_COLORS = {
  Received:       { bg: "#EFF6FF", text: "#1D4ED8", dot: "#3B82F6" },
  "Under Review": { bg: "#FFFBEB", text: "#92400E", dot: "#F59E0B" },
  "In Progress":  { bg: "#F0FDF4", text: "#166534", dot: "#22C55E" },
  Resolved:       { bg: "#F0FDF4", text: "#14532D", dot: "#16A34A" },
  Closed:         { bg: "#F9FAFB", text: "#374151", dot: "#9CA3AF" },
};

/**
 * Ordered list of statuses that drives the progress timeline bar.
 * Order matters — do not shuffle.
 */
export const STATUS_ORDER = ["Received", "Under Review", "In Progress", "Resolved"];
