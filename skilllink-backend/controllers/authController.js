const asyncHandler = require('express-async-handler');
const { User, Profile } = require('../models');
const { generateToken } = require('../middleware/authMiddleware');
const emailService = require('../utils/emailService');
const crypto = require('crypto'); // Import crypto
const { Op } = require('sequelize'); // Import Op


// ... (registerUser, loginUser, getMe functions remain the same) ...
// @desc    Register a new user
// @route   POST /api/v1/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { email, password, role, firstName, lastName } = req.body;

  if (!email || !password || !role) {
    res.status(400);
    throw new Error('Please add all fields (email, password, role)');
  }

  // Check if user exists
  const userExists = await User.findOne({ where: { email } });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  // Create user
  const user = await User.create({
    email,
    password,
    role,
  });

  // Create associated profile
  if (user) {
    await Profile.create({
      userId: user.id,
      firstName: firstName || '',
      lastName: lastName || '',
    });

    // We don't await this so the UI doesn't hang while email sends
    emailService.sendWelcomeEmail(user.email, firstName).catch(err => {
        console.error("Failed to send welcome email", err);
    });

    res.status(201).json({
      _id: user.id,
      email: user.email,
      role: user.role,
      token: generateToken(user.id),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Authenticate a user (login)
// @route   POST /api/v1/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user by email
  const user = await User.findOne({ where: { email } });

  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user.id,
      email: user.email,
      role: user.role,
      token: generateToken(user.id),
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Get current user data
// @route   GET /api/v1/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  // req.user is set by the 'protect' middleware
  const user = await User.findByPk(req.user.id, {
    include: [
      {
        model: Profile,
      },
    ],
    attributes: { exclude: ['password'] },
  });

  res.status(200).json(user);
});


// === NEW FUNCTIONS ===

// @desc    Forgot password
// @route   POST /api/v1/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ where: { email } });

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Generate token
  const resetToken = crypto.randomBytes(32).toString('hex');

  // Hash token and set to user
  user.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  user.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

  await user.save();

  // Send email
  try {
    await emailService.sendPasswordResetEmail(user.email, resetToken);
    res.status(200).json({ message: 'Password reset email sent' });
  } catch (err) {
    user.passwordResetToken = null;
    user.passwordResetExpires = null;
    await user.save();
    throw new Error('Email could not be sent');
  }
});

// @desc    Reset password
// @route   PUT /api/v1/auth/reset-password/:token
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
  // 1) Get user based on the token
  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  const user = await User.findOne({
    where: {
      passwordResetToken: hashedToken,
      passwordResetExpires: { [Op.gt]: Date.now() }, // Check if token is not expired
    },
  });

  // 2) If token has not expired, and there is a user, set the new password
  if (!user) {
    res.status(400);
    throw new Error('Token is invalid or has expired');
  }

  // 3) Update password and clear token fields
  user.password = req.body.password; // The 'beforeUpdate' hook will hash it
  user.passwordResetToken = null;
  user.passwordResetExpires = null;
  await user.save();

  // 4) Log the user in, send JWT
  res.json({
    _id: user.id,
    email: user.email,
    role: user.role,
    token: generateToken(user.id),
  });
});

// === END OF NEW FUNCTIONS ===

module.exports = {
  registerUser,
  loginUser,
  getMe,
  forgotPassword, // Export new functions
  resetPassword,

};