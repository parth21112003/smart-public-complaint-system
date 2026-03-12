/**
 * complaint-service/src/services/department.service.js
 *
 * Maps a complaint category to the responsible government department.
 * Used as a fallback when the AI is unavailable.
 */

const DEPARTMENT_MAP = {
  Road:        "Roads & Infrastructure Department",
  Water:       "Water Supply Department",
  Electricity: "Electricity Board",
  Garbage:     "Sanitation & Waste Department",
  Safety:      "Public Safety Department",
};

const categorizationService = require("./categorization.service");

const departmentService = {
  /**
   * Get department name for a given category.
   *
   * @param {string} category — one of the 5 valid categories
   * @returns {string}
   */
  fromCategory: (category) => {
    return DEPARTMENT_MAP[category] || DEPARTMENT_MAP["Road"];
  },

  /**
   * Fallback: determine department from description + user category.
   * (Uses categorization service to detect category first.)
   *
   * @param {string}      description
   * @param {string|null} userCategory
   * @returns {string}
   */
  fallback: (description, userCategory) => {
    const category = categorizationService.fallback(description, userCategory);
    return DEPARTMENT_MAP[category] || DEPARTMENT_MAP["Road"];
  },
};

module.exports = departmentService;
