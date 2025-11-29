const express = require('express');
const router = express.Router();
const {
  getMyProfile,
  createOrUpdateProfile,
  getProfileByUserId,
  getAllFreelancerProfiles,
  addPortfolioItem,    // Import
  deletePortfolioItem, // Import
} = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Handle multipart form data for profile edit
const profileUpload = upload.fields([
  { name: 'profilePhoto', maxCount: 1 },
  { name: 'resume', maxCount: 1 },
]);

router
  .route('/me')
  .get(protect, getMyProfile)
  .put(protect, profileUpload, createOrUpdateProfile);

router.get('/freelancers', getAllFreelancerProfiles);
router.get('/user/:userId', getProfileByUserId);

// 👈 === NEW PORTFOLIO ROUTES ===
router.post(
  '/portfolio', 
  protect, 
  upload.single('image'), // Expect a single file named 'image'
  addPortfolioItem
);

router.delete(
  '/portfolio/:id', 
  protect, 
  deletePortfolioItem
);
// === END ===

module.exports = router;