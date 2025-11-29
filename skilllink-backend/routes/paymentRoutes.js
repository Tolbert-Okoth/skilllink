const express = require('express');
const router = express.Router();
const {
  createPaymentIntent,
  // We have removed stripeWebhook from here
} = require('../controllers/paymentController');
const { protect, isClient } = require('../middleware/authMiddleware');

// All routes in this file are protected and need express.json()
router.use(protect);

router.post('/create-payment-intent', isClient, createPaymentIntent);

// We will add other API routes here later (e.g., get payment history)

module.exports = router;