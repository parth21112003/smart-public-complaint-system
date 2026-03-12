/**
 * complaint-service/src/services/categorization.service.js
 *
 * Rule-based fallback category detection.
 * Used when the AI model is unavailable or times out.
 *
 * Logic:
 *  1. If the user provided a valid category, use it.
 *  2. Otherwise, scan the description for keywords.
 *  3. Default to "Road" if no match found.
 */

// Keyword → category mapping (order matters — more specific first)
const CATEGORY_KEYWORDS = [
  {
    category: "Water",
    keywords: ["water", "pipe", "leak", "leaking", "flood", "drainage", "sewage",
               "overflow", "tap", "supply", "plumbing", "sewer"],
  },
  {
    category: "Electricity",
    keywords: ["electricity", "electric", "power", "light", "wire", "cable",
               "outage", "blackout", "transformer", "streetlight", "street light",
               "lamp", "voltage"],
  },
  {
    category: "Garbage",
    keywords: ["garbage", "trash", "waste", "rubbish", "litter", "dump",
               "sanitation", "refuse", "compost", "recycling", "bin", "smell",
               "odour", "odor"],
  },
  {
    category: "Safety",
    keywords: ["safety", "crime", "theft", "robbery", "assault", "accident",
               "dangerous", "unsafe", "hazard", "risk", "fire", "emergency",
               "police", "violence", "dog", "stray", "drunk"],
  },
  {
    category: "Road",
    keywords: ["road", "pothole", "crack", "pavement", "footpath", "sidewalk",
               "traffic", "signal", "sign", "bridge", "construction", "manhole",
               "street", "highway", "vehicle"],
  },
];

const VALID_CATEGORIES = new Set(["Road", "Water", "Electricity", "Garbage", "Safety"]);

const categorizationService = {
  /**
   * Fallback category detection when AI is unavailable.
   *
   * @param {string}      description  — complaint text
   * @param {string|null} userCategory — what the user selected
   * @returns {string}    one of: Road, Water, Electricity, Garbage, Safety
   */
  fallback: (description, userCategory) => {
    // Use user's category if it's already valid
    if (userCategory && VALID_CATEGORIES.has(userCategory)) {
      return userCategory;
    }

    // Keyword scan
    const lower = (description || "").toLowerCase();

    for (const { category, keywords } of CATEGORY_KEYWORDS) {
      if (keywords.some((kw) => lower.includes(kw))) {
        return category;
      }
    }

    // Default
    return "Road";
  },
};

module.exports = categorizationService;
