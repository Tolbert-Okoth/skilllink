const asyncHandler = require('express-async-handler');
const { Job, User, Profile, Application } = require('../models');
const { Op } = require('sequelize');
const { createNotification } = require('../utils/notificationService'); // 👈 IMPORT

// @desc    Post a new job
// @route   POST /api/v1/jobs
// @access  Private (Client only)
const postJob = asyncHandler(async (req, res) => {
  const { title, description, category, budget, location } = req.body;

  if (!title || !description) {
    res.status(400);
    throw new Error('Title and description are required');
  }

  const job = await Job.create({
    title,
    description,
    category,
    budget,
    location,
    clientId: req.user.id,
  });

  res.status(201).json(job);
});

// @desc    Get all jobs (with filters)
// @route   GET /api/v1/jobs
// @access  Public
// 👈 === UPDATED FUNCTION: ADVANCED SEARCH & PAGINATION ===
// @desc    Get all jobs (with filters, sort, pagination)
// @route   GET /api/v1/jobs
// @access  Public
const getAllJobs = asyncHandler(async (req, res) => {
  const { 
    category, 
    location, 
    minBudget, 
    maxBudget, 
    q, 
    sortBy, 
    page = 1, 
    limit = 10 
  } = req.query;

  // 1. Build Filtering Logic
  let whereClause = { status: 'open' };

  if (category) {
    whereClause.category = { [Op.iLike]: `%${category}%` };
  }
  
  if (location) {
    whereClause.location = { [Op.iLike]: `%${location}%` };
  }

  // Budget Filter (Range)
  if (minBudget && maxBudget) {
    whereClause.budget = { [Op.between]: [parseFloat(minBudget), parseFloat(maxBudget)] };
  } else if (minBudget) {
    whereClause.budget = { [Op.gte]: parseFloat(minBudget) };
  } else if (maxBudget) {
    whereClause.budget = { [Op.lte]: parseFloat(maxBudget) };
  }

  // Keyword Search
  if (q) {
    whereClause[Op.or] = [
      { title: { [Op.iLike]: `%${q}%` } },
      { description: { [Op.iLike]: `%${q}%` } },
    ];
  }

  // 2. Build Sorting Logic
  let orderClause = [['createdAt', 'DESC']]; // Default: Newest first
  
  if (sortBy === 'oldest') {
    orderClause = [['createdAt', 'ASC']];
  } else if (sortBy === 'highest_budget') {
    orderClause = [['budget', 'DESC']];
  } else if (sortBy === 'lowest_budget') {
    orderClause = [['budget', 'ASC']];
  }

  // 3. Implement Pagination
  const offset = (page - 1) * limit;

  // findAndCountAll returns both the data and the total count
  const { count, rows } = await Job.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: User,
        as: 'client',
        attributes: ['id', 'createdAt'],
        include: [{ model: Profile, attributes: ['firstName', 'lastName'] }],
      },
    ],
    order: orderClause,
    limit: parseInt(limit),
    offset: parseInt(offset),
  });

  res.status(200).json({
    jobs: rows,
    totalJobs: count,
    totalPages: Math.ceil(count / limit),
    currentPage: parseInt(page),
  });
});
// @desc    Get job by ID
// @route   GET /api/v1/jobs/:id
// @access  Public
const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findByPk(req.params.id, {
    include: [
      {
        model: User,
        as: 'client',
        attributes: ['id', 'createdAt'],
        include: [{ model: Profile, attributes: ['firstName', 'lastName'] }],
      },
    ],
  });
  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }
  res.status(200).json(job);
});

// @desc    Update a job
// @route   PUT /api/v1/jobs/:id
// @access  Private (Client only, own job)
const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findByPk(req.params.id);
  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }
  if (job.clientId !== req.user.id) {
    res.status(403);
    throw new Error('User not authorized to update this job');
  }
  const updatedJob = await job.update(req.body);
  res.status(200).json(updatedJob);
});

// @desc    Delete a job
// @route   DELETE /api/v1/jobs/:id
// @access  Private (Client only, own job)
const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findByPk(req.params.id);
  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }
  if (job.clientId !== req.user.id) {
    res.status(403);
    throw new Error('User not authorized to delete this job');
  }
  await job.destroy();
  res.status(200).json({ message: 'Job removed' });
});

// @desc    Get jobs posted by the logged-in client
// @route   GET /api/v1/jobs/my-jobs
// @access  Private (Client)
const getMyPostedJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.findAll({
    where: { clientId: req.user.id },
    order: [['createdAt', 'DESC']],
    include: [
      { 
        model: Application, 
        as: 'applications',
        where: { status: 'accepted' },
        required: false 
      }
    ], 
  });
  res.status(200).json(jobs);
});

// @desc    Mark a job as completed
// @route   PUT /api/v1/jobs/:id/complete
// @access  Private (Client only, own job)
const completeJob = asyncHandler(async (req, res) => {
  const io = req.app.get('socketio'); // 👈 GET SOCKETS
  const job = await Job.findByPk(req.params.id, {
    include: [{
      model: Application,
      as: 'applications',
      where: { status: 'accepted' },
      required: false
    }]
  });

  if (!job) { res.status(404); throw new Error('Job not found'); }
  if (job.clientId !== req.user.id) { res.status(403); throw new Error('User not authorized'); }
  if (!['in_progress', 'completed'].includes(job.status) && !job.isDelivered) { res.status(400); throw new Error('Job must be in progress or delivered to be completed'); }

  job.status = 'completed';
  await job.save();

  // 👈 CREATE NOTIFICATION
  if (job.applications && job.applications.length > 0) {
    const freelancerToNotify = job.applications[0].freelancerId;
    await createNotification(
      io,
      freelancerToNotify,
      'JOB_COMPLETED',
      `The client has marked "${job.title}" as completed.`,
      `/dashboard/my-projects`,
      req.user.id
    );
  }
  // === END ===

  res.status(200).json(job);
});

// @desc    Mark a job as delivered (by freelancer)
// @route   PUT /api/v1/jobs/:id/deliver
// @access  Private (Freelancer only)
const deliverJob = asyncHandler(async (req, res) => {
  const io = req.app.get('socketio'); // 👈 GET SOCKETS
  const job = await Job.findByPk(req.params.id, {
    include: [
      { 
        model: Application, 
        as: 'applications',
        where: { status: 'accepted' },
        required: true 
      }
    ]
  });

  if (!job) { res.status(404); throw new Error('Job with an accepted application not found'); }

  const acceptedFreelancerId = job.applications[0].freelancerId;
  if (acceptedFreelancerId !== req.user.id) { res.status(403); throw new Error('User is not the accepted freelancer for this job'); }
  if (job.status !== 'in_progress') { res.status(400); throw new Error('Only jobs that are in progress can be delivered'); }
  if (job.isDelivered) { res.status(400); throw new Error('Work has already been delivered for this job'); }

  job.isDelivered = true;
  await job.save();

  // 👈 CREATE NOTIFICATION
  const clientToNotify = job.clientId;
  const freelancerName = req.user.Profile?.firstName || 'Your freelancer';
  await createNotification(
    io,
    clientToNotify,
    'WORK_DELIVERED',
    `${freelancerName} has delivered the work for "${job.title}".`,
    `/dashboard/my-jobs`,
    req.user.id
  );
  // === END ===

  res.status(200).json(job);
});


module.exports = {
  postJob,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
  getMyPostedJobs,
  completeJob,
  deliverJob,
};