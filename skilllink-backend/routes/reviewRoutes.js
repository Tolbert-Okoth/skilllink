const express = require('express');
const router = express.Router();
const { postReview, getReviewsForUser } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

// 👈 1. IMPORT VALIDATION TOOLS
const validate = require('../middleware/validationMiddleware');
const schemas = require('../utils/validationSchemas');

router.post(
  '/job/:jobId', 
  protect, 
  validate(schemas.postReview), // 👈 2. VALIDATE REVIEW
  postReview
);

router.get('/user/:userId', getReviewsForUser);

module.exports = router;