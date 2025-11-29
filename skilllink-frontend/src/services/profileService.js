import api from './api';

const getMyProfile = () => {
  return api.get('/profile/me');
};

const updateMyProfile = (formData) => {
  return api.put('/profile/me', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

const getProfileByUserId = (userId) => {
  return api.get(`/profile/user/${userId}`);
};
const addPortfolioItem = (formData) => {
  return api.post('/profile/portfolio', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

const deletePortfolioItem = (id) => {
  return api.delete(`/profile/portfolio/${id}`);
};

const profileService = {
  getMyProfile,
  updateMyProfile,
  getProfileByUserId,
  addPortfolioItem,
  deletePortfolioItem,
};

export default profileService;