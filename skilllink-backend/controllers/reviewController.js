const asyncHandler = require('express-async-handler');
const { Review, Job, User, Profile } = require('../models');
const { createNotification } = require('../utils/notificationService'); // 👈 IMPORT

// @desc    Post a review for a job
// @route   POST /api/v1/reviews/job/:jobId
// @access  Private
const postReview = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { rating, comment } = req.body;
  const reviewerId = req.user.id;
  const io = req.app.get('socketio'); // 👈 GET SOCKETS

  const job = await Job.findByPk(jobId, {
    include: [{
      model: User,
      as: 'client',
      include: [Profile]
    }]
  });

  if (!job) { res.status(404); throw new Error('Job not found'); }
  if (job.status !== 'completed') { res.status(400); throw new Error('Reviews can only be left for completed jobs'); }

  let revieweeId;
  let reviewerName = req.user.Profile?.firstName || 'A user';
  
  if (req.user.role === 'client' && job.clientId === reviewerId) {
    // Client is reviewing Freelancer
    const acceptedApp = await job.getApplications({ 
      where: { status: 'accepted' },
      include: [{ model: User, as: 'freelancer', include: [Profile] }]
    });
    if (!acceptedApp || acceptedApp.length === 0) { res.status(400); throw new Error('No freelancer was hired for this job'); }
    revieweeId = acceptedApp[0].freelancerId;
  } else {
    // Freelancer is reviewing Client
    const isFreelancerOnJob = await job.getApplications({
      where: { freelancerId: reviewerId, status: 'accepted' },
    });
    if (!isFreelancerOnJob || isFreelancerOnJob.length === 0) { res.status(403); throw new Error('You were not the freelancer for this job'); }
    revieweeId = job.clientId;
  }

  const existingReview = await Review.findOne({
    where: { jobId, reviewerId },
  });
  if (existingReview) { res.status(400); throw new Error('You have already reviewed this job'); }

  const review = await Review.create({
    jobId,
    reviewerId,
    revieweeId,
    rating,
    comment,
  });

  // 👈 CREATE NOTIFICATION
  await createNotification(
    io,
    revieweeId,
    'NEW_REVIEW',
    `${reviewerName} left you a ${rating}-star review for "${job.title}".`,
    `/profile/${revieweeId}`,
    reviewerId
  );
  // === END ===

  res.status(201).json(review);
});

// @desc    Get all reviews for a specific user
// @route   GET /api/v1/reviews/user/:userId
// @access  Public
const getReviewsForUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const reviews = await Review.findAll({
    where: { revieweeId: userId },
    include: [
      {
        model: User,
        as: 'reviewer',
        attributes: ['id'],
        include: [{ model: Profile, attributes: ['firstName', 'lastName'] }],
      },
      {
        model: Job,
        attributes: ['title'],
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  res.status(200).json(reviews);
});

module.exports = {
  postReview,
  getReviewsForUser,
};