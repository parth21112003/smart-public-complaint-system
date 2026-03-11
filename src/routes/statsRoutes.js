const express = require('express');
const router = express.Router();

const {
 totalComplaints,
 byDepartment,
 byStatus
} = require('../controllers/statsController');

router.get('/total',totalComplaints);
router.get('/departments',byDepartment);
router.get('/by-status',byStatus);

module.exports = router;