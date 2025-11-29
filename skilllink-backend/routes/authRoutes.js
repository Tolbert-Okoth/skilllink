const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getMe,
  forgotPassword,
  resetPassword,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// 👈 1. IMPORT VALIDATION TOOLS
const validate = require('../middleware/validationMiddleware');
const schemas = require('../utils/validationSchemas');

// 👈 2. APPLY VALIDATION MIDDLEWARE
router.post('/register', validate(schemas.register), registerUser);
router.post('/login', validate(schemas.login), loginUser);
// === END ===

router.get('/me', protect, getMe);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);

module.exports = router;