import api from './api.js';

const getAllJobs = (params) => {
  return api.get('/jobs', { params });
};

const getJobById = (id) => {
  return api.get(`/jobs/${id}`);
};

const postJob = (jobData) => {
  return api.post('/jobs', jobData);
};

const getMyPostedJobs = () => {
  return api.get('/jobs/my-jobs');
};

const completeJob = (jobId) => {
  return api.put(`/jobs/${jobId}/complete`);
};

// 👈 === ADD THIS NEW FUNCTION ===
const deliverJob = (jobId) => {
  return api.put(`/jobs/${jobId}/deliver`);
};
// === END OF NEW FUNCTION ===

const jobService = {
  getAllJobs,
  getJobById,
  postJob,
  getMyPostedJobs,
  completeJob,
  deliverJob, // 👈 Export it
};

export default jobService;