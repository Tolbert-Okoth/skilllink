const asyncHandler = require('express-async-handler');
const { User, Job, Payment, Sequelize } = require('../models');
const { Op } = require('sequelize');

// @desc    Get Admin Dashboard Statistics
// @route   GET /api/v1/admin/stats
// @access  Private (Admin only)
const getDashboardStats = asyncHandler(async (req, res) => {
  // 1. Count Total Users
  const totalUsers = await User.count();
  const totalFreelancers = await User.count({ where: { role: 'freelancer' } });
  const totalClients = await User.count({ where: { role: 'client' } });

  // 2. Count Total Jobs
  const totalJobs = await Job.count();
  const activeJobs = await Job.count({ where: { status: 'in_progress' } });
  const completedJobs = await Job.count({ where: { status: 'completed' } });

  // 3. Calculate Total Earnings (Sum of all successful payments)
  const earningsResult = await Payment.sum('amount', {
    where: { status: 'succeeded' }
  });
  const totalRevenue = earningsResult || 0;

  res.status(200).json({
    users: { total: totalUsers, freelancers: totalFreelancers, clients: totalClients },
    jobs: { total: totalJobs, active: activeJobs, completed: completedJobs },
    revenue: totalRevenue
  });
});

// @desc    Get All Users
// @route   GET /api/v1/admin/users
// @access  Private (Admin only)
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.findAll({
    attributes: ['id', 'email', 'role', 'createdAt'],
    order: [['createdAt', 'DESC']],
  });
  res.status(200).json(users);
});

// @desc    Delete User
// @route   DELETE /api/v1/admin/users/:id
// @access  Private (Admin only)
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Prevent deleting yourself
  if (user.id === req.user.id) {
    res.status(400);
    throw new Error('You cannot delete your own admin account');
  }

  await user.destroy();
  res.status(200).json({ message: 'User deleted successfully' });
});

// @desc    Get All Jobs
// @route   GET /api/v1/admin/jobs
// @access  Private (Admin only)
const getAllJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.findAll({
    order: [['createdAt', 'DESC']],
    include: [
      { model: User, as: 'client', attributes: ['email'] }
    ]
  });
  res.status(200).json(jobs);
});

// @desc    Delete Job
// @route   DELETE /api/v1/admin/jobs/:id
// @access  Private (Admin only)
const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findByPk(req.params.id);

  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }

  await job.destroy();
  res.status(200).json({ message: 'Job deleted successfully' });
});

module.exports = {
  getDashboardStats,
  getAllUsers,
  deleteUser,
  getAllJobs,
  deleteJob
};