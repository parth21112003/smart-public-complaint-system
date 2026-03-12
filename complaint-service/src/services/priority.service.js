/**
 * complaint-service/src/services/priority.service.js
 *
 * Rule-based priority detection.
 * Used when AI is unavailable.
 *
 * Priority scale:
 *  High   — immediate danger, health risk, days-long disruption
 *  Medium — ongoing inconvenience, moderate impact
 *  Low    — minor issue, no urgency
 */

const HIGH_KEYWORDS = [
  // Water emergencies
  "everywhere", "days", "flooding", "overflow", "sewage",
  // Electrical emergencies
  "live wire", "fire", "sparking", "electrocution", "no power",
  // Safety emergencies
  "accident", "injured", "injury", "danger", "dangerous", "emergency",
  "blood", "attack", "robbery", "violence",
  // Time indicators of prolonged suffering
  "2 days", "3 days", "week", "weeks", "month", "months",
  "no water", "no electricity",
];

const MEDIUM_KEYWORDS = [
  "broken", "not working", "damaged", "blocked",
  "pothole", "main road", "street light",
  "collection", "smells", "bad smell",
  "slow", "intermittent",
];

// Phrases that force Low regardless of other keywords (e.g. "small pothole")
const LOW_OVERRIDE_PATTERNS = [
  /\bsmall\b/,
  /\bminor\b/,
  /\bslight\b/,
  /\btiny\b/,
  /\blittle\b/,
];

const priorityService = {
  /**
   * Fallback priority detection from complaint text.
   *
   * @param {string} description — complaint text
   * @returns {"High"|"Medium"|"Low"}
   */
  fallback: (description) => {
    const lower = (description || "").toLowerCase();

    // High always wins — true emergencies
    if (HIGH_KEYWORDS.some((kw) => lower.includes(kw))) return "High";

    // "small pothole", "minor crack" etc. → Low
    if (LOW_OVERRIDE_PATTERNS.some((re) => re.test(lower))) return "Low";

    if (MEDIUM_KEYWORDS.some((kw) => lower.includes(kw))) return "Medium";
    return "Low";
  },
};

module.exports = priorityService;
