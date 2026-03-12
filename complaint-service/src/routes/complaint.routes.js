/**
 * complaint-service/src/routes/complaint.routes.js
 *
 * Routes exposed by the Complaint Processing Service.
 *
 *  POST /process-complaint  — receive and process a new complaint
 *  GET  /complaints/:id     — retrieve a previously processed complaint
 */

const express    = require("express");
const router     = express.Router();
const controller = require("../controllers/complaint.controller");

router.post("/process-complaint", controller.process);
router.get("/complaints/:id",     controller.getById);

module.exports = router;
