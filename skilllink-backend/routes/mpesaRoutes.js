const express = require('express');
const router = express.Router();
const {
  initiateSTK,
  mpesaSTKCallback,
} = require('../controllers/mpesaController');
const { protect, isClient } = require('../middleware/authMiddleware');

// @desc    Initiate STK Push (User-facing)
router.post('/initiate-stk', protect, isClient, initiateSTK);

// @desc    M-Pesa STK Callback (Safaricom-facing)
// This route does not need 'protect' middleware as it's public
router.post('/stk-callback', mpesaSTKCallback);

module.exports = router;