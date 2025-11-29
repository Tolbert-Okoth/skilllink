import api from './api.js';

const getStats = () => {
  return api.get('/admin/stats');
};

const getAllUsers = () => {
  return api.get('/admin/users');
};

const deleteUser = (id) => {
  return api.delete(`/admin/users/${id}`);
};

const getAllJobs = () => {
  return api.get('/admin/jobs');
};

const deleteJob = (id) => {
  return api.delete(`/admin/jobs/${id}`);
};

const adminService = {
  getStats,
  getAllUsers,
  deleteUser,
  getAllJobs,
  deleteJob
};

export default adminService;