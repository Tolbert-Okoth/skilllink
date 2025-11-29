import api from './api';

const applyForJob = (jobId, data) => {
  return api.post(`/jobs/${jobId}/apply`, data);
};

const getJobApplications = (jobId) => {
  return api.get(`/jobs/${jobId}/applications`);
};

const getMyApplications = () => {
  return api.get('/applications/my-applications');
};

const updateApplicationStatus = (appId, status) => {
  return api.put(`/applications/${appId}/status`, { status });
};

const applicationService = {
  applyForJob,
  getJobApplications,
  getMyApplications,
  updateApplicationStatus,
};

export default applicationService;