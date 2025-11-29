const asyncHandler = require('express-async-handler');
const { Profile, User, PortfolioItem } = require('../models');

// @desc    Get user profile
// @route   GET /api/v1/profile/me
// @access  Private
const getMyProfile = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({
    where: { userId: req.user.id },
    include: [
      {
        model: User,
        attributes: ['email', 'role'],
      },
      { model: PortfolioItem, as: 'portfolio' },
    ],
  });

  if (!profile) {
    res.status(404);
    throw new Error('Profile not found');
  }

  res.status(200).json(profile);
});

// @desc    Create or update user profile
// @route   PUT /api/v1/profile/me
// @access  Private
const createOrUpdateProfile = asyncHandler(async (req, res) => {
  const {
    firstName,
    lastName,
    bio,
    skills,
    hourlyRate,
    location,
    portfolioLinks,
  } = req.body;

  const [profile, created] = await Profile.findOrCreate({
    where: { userId: req.user.id },
    defaults: {
      userId: req.user.id,
      firstName,
      lastName,
      bio,
      skills: typeof skills === 'string' ? skills.split(',').filter(Boolean) : [],
      hourlyRate,
      location,
      portfolioLinks: typeof portfolioLinks === 'string' ? portfolioLinks.split(',').filter(Boolean) : [],
    },
  });

  if (!created) {
    // If profile already exists, update it
    profile.firstName = firstName || profile.firstName;
    profile.lastName = lastName || profile.lastName;
    profile.bio = bio || profile.bio;
    profile.hourlyRate = hourlyRate || profile.hourlyRate;
    profile.location = location || profile.location;

    // Convert skills string back to array
    if (typeof skills === 'string') {
      profile.skills = skills.split(',').filter(Boolean);
    } else {
      profile.skills = []; 
    }

    // Convert portfolioLinks string back to array
    if (typeof portfolioLinks === 'string') {
      profile.portfolioLinks = portfolioLinks.split(',').filter(Boolean);
    } else {
      profile.portfolioLinks = [];
    }

    // 👈 === FIXED: Handle file uploads (Cloudinary Only) ===
    if (req.files) {
      if (req.files.profilePhoto) {
        profile.profilePhotoUrl = req.files.profilePhoto[0].path;
      }
      if (req.files.resume) {
        profile.resumeUrl = req.files.resume[0].path;
      }
    }
    // === END FIX ===

    await profile.save();
  }

  res.status(200).json(profile);
});

// @desc    Get profile by user ID
// @route   GET /api/v1/profile/user/:userId
// @access  Public
const getProfileByUserId = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({
    where: { userId: req.params.userId },
    include: [
      { model: User, attributes: ['email', 'role', 'createdAt'] },
      { model: PortfolioItem, as: 'portfolio' }
    ],
  });

  if (!profile) {
    res.status(404);
    throw new Error('Profile not found');
  }

  res.status(200).json(profile);
});

// @desc    Get all freelancer profiles
// @route   GET /api/v1/profile/freelancers
// @access  Public
const getAllFreelancerProfiles = asyncHandler(async (req, res) => {
  const profiles = await Profile.findAll({
    include: [
      {
        model: User,
        where: { role: 'freelancer' },
        attributes: ['email', 'role'],
      },
    ],
  });

  res.status(200).json(profiles);
});

// @desc    Add a portfolio item
// @route   POST /api/v1/profile/portfolio
// @access  Private
const addPortfolioItem = asyncHandler(async (req, res) => {
  const { title, description, projectLink } = req.body;
  
  if (!req.file) {
    res.status(400);
    throw new Error('Image is required');
  }

  const profile = await Profile.findOne({ where: { userId: req.user.id } });
  if (!profile) {
    res.status(404);
    throw new Error('Profile not found. Please create a profile first.');
  }

  const portfolioItem = await PortfolioItem.create({
    profileId: profile.id,
    title,
    description,
    projectLink,
    imageUrl: req.file.path
  });

  res.status(201).json(portfolioItem);
});

// @desc    Delete a portfolio item
// @route   DELETE /api/v1/profile/portfolio/:id
// @access  Private
const deletePortfolioItem = asyncHandler(async (req, res) => {
  const item = await PortfolioItem.findByPk(req.params.id);

  if (!item) {
    res.status(404);
    throw new Error('Portfolio item not found');
  }

  const profile = await Profile.findByPk(item.profileId);
  if (profile.userId !== req.user.id) {
    res.status(403);
    throw new Error('Not authorized to delete this item');
  }

  await item.destroy();
  res.status(200).json({ message: 'Item deleted' });
});

module.exports = {
  getMyProfile,
  createOrUpdateProfile,
  getProfileByUserId,
  getAllFreelancerProfiles,
  addPortfolioItem,
  deletePortfolioItem,
};