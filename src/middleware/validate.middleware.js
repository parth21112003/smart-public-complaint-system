/**
 * api-gateway/src/middleware/validate.middleware.js
 *
 * Uses express-validator to enforce required fields before the
 * request is forwarded to the complaint-service.
 *
 * Rules:
 *  • name        — required, non-empty string
 *  • phone       — required, 7–15 digit number
 *  • location    — required, non-empty string
 *  • description — required, minimum 10 characters
 *  • category    — optional (AI will detect/correct it)
 */

const { body, validationResult } = require("express-validator");

// Validation rule definitions
const complaintRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required.")
    .isLength({ max: 100 })
    .withMessage("Name must be under 100 characters."),

  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required.")
    .matches(/^\+?[0-9]{7,15}$/)
    .withMessage("Phone must be a valid number (7–15 digits)."),

  body("location")
    .trim()
    .notEmpty()
    .withMessage("Location is required.")
    .isLength({ max: 200 })
    .withMessage("Location must be under 200 characters."),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required.")
    .isLength({ min: 10 })
    .withMessage("Description must be at least 10 characters.")
    .isLength({ max: 2000 })
    .withMessage("Description must be under 2000 characters."),

  // category is optional — AI will predict or correct it
  body("category")
    .optional({ nullable: true, checkFalsy: true })
    .isIn(["Road", "Water", "Electricity", "Garbage", "Safety", ""])
    .withMessage("Category must be one of: Road, Water, Electricity, Garbage, Safety."),
];

/**
 * Middleware that runs validation rules then checks for errors.
 * Returns 422 with a list of field errors if validation fails.
 */
const validateComplaint = [
  ...complaintRules,
  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: false,
        error:   "Validation failed",
        errors:  errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    next();
  },
];

module.exports = { validateComplaint };
