const express = require('express');
const router = express.Router();
const {
  getMyApplications,
  updateApplicationStatus,
} = require('../controllers/applicationController');
const { protect, isFreelancer, isClient } = require('../middleware/authMiddleware');

router.get('/my-applications', protect, isFreelancer, getMyApplications);
router.put('/:appId/status', protect, isClient, updateApplicationStatus);

module.exports = router;