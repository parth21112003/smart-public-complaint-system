const express = require('express');
const router = express.Router();

const {
 storeComplaint,
 trackComplaint,
 updateStatus
} = require('../controllers/complaintController');

router.post('/internal',storeComplaint);

router.get('/:id',trackComplaint);

router.patch('/:id/status',updateStatus);

module.exports = router;