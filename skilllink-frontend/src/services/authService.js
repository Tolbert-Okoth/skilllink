import api from './api';

const login = (email, password) => {
  return api.post('/auth/login', { email, password });
};

const register = (email, password, role, firstName, lastName) => {
  return api.post('/auth/register', { email, password, role, firstName, lastName });
};

const getMe = () => {
  return api.get('/auth/me');
};

// === NEW FUNCTIONS ===
const forgotPassword = (email) => {
  return api.post('/auth/forgot-password', { email });
};

const resetPassword = (token, password) => {
  return api.put(`/auth/reset-password/${token}`, { password });
};
// === END OF NEW FUNCTIONS ===

const authService = {
  login,
  register,
  getMe,
  forgotPassword, // Export
  resetPassword,  // Export
};

export default authService;