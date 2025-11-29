const express = require('express');
const router = express.Router();
const {
  postJob,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
  getMyPostedJobs,
  completeJob,
  deliverJob,
} = require('../controllers/jobController');
const { applyForJob, getJobApplications } = require('../controllers/applicationController');
const { protect, isClient, isFreelancer } = require('../middleware/authMiddleware');

// 👈 1. IMPORT VALIDATION TOOLS
const validate = require('../middleware/validationMiddleware');
const schemas = require('../utils/validationSchemas');

// General Job Routes
router.route('/').get(getAllJobs).post(
  protect, 
  isClient, 
  validate(schemas.postJob), // 👈 2. VALIDATE JOB POST
  postJob
);

router.get('/my-jobs', protect, isClient, getMyPostedJobs);

router.route('/:id/complete').put(protect, isClient, completeJob);
router.route('/:id/deliver').put(protect, isFreelancer, deliverJob);

router
  .route('/:id')
  .get(getJobById)
  .put(protect, isClient, updateJob)
  .delete(protect, isClient, deleteJob);

// Job Application Routes (nested under jobs)
router
  .route('/:jobId/apply')
  .post(protect, isFreelancer, applyForJob);

router
  .route('/:jobId/applications')
  .get(protect, isClient, getJobApplications);

module.exports = router;