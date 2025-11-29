const asyncHandler = require('express-async-handler');
const { Application, Job, User, Profile, Conversation } = require('../models');
const { createNotification } = require('../utils/notificationService'); // 👈 IMPORT

// @desc    Apply for a job
// @route   POST /api/v1/jobs/:jobId/apply
// @access  Private (Freelancer only)
const applyForJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { coverLetter, bidAmount } = req.body;
  const io = req.app.get('socketio'); // 👈 GET SOCKETS

  const job = await Job.findByPk(jobId);
  if (!job) { res.status(404); throw new Error('Job not found'); }
  if (job.status !== 'open') { res.status(400); throw new Error('This job is no longer open for applications'); }
  const existingApplication = await Application.findOne({
    where: { jobId, freelancerId: req.user.id },
  });
  if (existingApplication) { res.status(400); throw new Error('You have already applied for this job'); }

  const application = await Application.create({
    jobId,
    freelancerId: req.user.id,
    coverLetter,
    bidAmount,
  });

  // 👈 CREATE NOTIFICATION
  const clientToNotify = job.clientId;
  const freelancerName = req.user.Profile?.firstName || 'A freelancer';
  await createNotification(
    io,
    clientToNotify,
    'NEW_APPLICATION',
    `${freelancerName} applied for your job: "${job.title}"`,
    `/job/${jobId}/applicants`,
    req.user.id
  );
  // === END ===

  res.status(201).json(application);
});

// @desc    Get all applications for a specific job (for client)
// @route   GET /api/v1/jobs/:jobId/applications
// @access  Private (Client only, own job)
const getJobApplications = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const job = await Job.findByPk(jobId);
  if (!job) { res.status(404); throw new Error('Job not found'); }
  if (job.clientId !== req.user.id) { res.status(403); throw new Error('User not authorized'); }

  const applications = await Application.findAll({
    where: { jobId },
    include: [
      {
        model: User,
        as: 'freelancer',
        attributes: ['id', 'email'],
        include: [{ model: Profile, attributes: ['firstName', 'lastName', 'profilePhotoUrl', 'skills'] }],
      },
    ],
  });
  res.status(200).json(applications);
});

// @desc    Get all applications submitted by the logged-in freelancer
// @route   GET /api/v1/applications/my-applications
// @access  Private (Freelancer only)
const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.findAll({
    where: { freelancerId: req.user.id },
    include: [
      {
        model: Job,
        attributes: ['title', 'status', 'isDelivered'],
      },
      {
        model: Conversation,
        attributes: ['id']
      }
    ],
    order: [['createdAt', 'DESC']],
  });
  res.status(200).json(applications);
});

// @desc    Update application status (accept/reject)
// @route   PUT /api/v1/applications/:appId/status
// @access  Private (Client only, own job)
const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { appId } = req.params;
  const { status } = req.body; 
  const io = req.app.get('socketio'); // 👈 GET SOCKETS

  if (!status || !['accepted', 'rejected'].includes(status)) { res.status(400); throw new Error('Invalid status.'); }

  const application = await Application.findByPk(appId, { include: [Job] });
  if (!application) { res.status(404); throw new Error('Application not found'); }
  if (application.Job.clientId !== req.user.id) { res.status(403); throw new Error('User not authorized'); }

  application.status = status;
  await application.save();

  const job = application.Job;
  const freelancerToNotify = application.freelancerId;
  
  if (status === 'accepted') {
    job.status = 'in_progress';
    await job.save();

    await Conversation.findOrCreate({
      where: { applicationId: application.id },
      defaults: { applicationId: application.id },
    });

    // 👈 CREATE "ACCEPTED" NOTIFICATION
    await createNotification(
      io,
      freelancerToNotify,
      'APP_ACCEPTED',
      `Your application for "${job.title}" was accepted!`,
      `/messages`,
      req.user.id
    );
  } else if (status === 'rejected') {
    // 👈 CREATE "REJECTED" NOTIFICATION
    await createNotification(
      io,
      freelancerToNotify,
      'APP_REJECTED',
      `Your application for "${job.title}" was not selected.`,
      `/jobs`,
      req.user.id
    );
  }
  res.status(200).json(application);
});

module.exports = {
  applyForJob,
  getJobApplications,
  getMyApplications,
  updateApplicationStatus,
};