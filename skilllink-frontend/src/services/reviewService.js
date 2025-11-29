import api from './api.js';

const postReview = (jobId, data) => {
  // data should be { rating, comment }
  return api.post(`/reviews/job/${jobId}`, data);
};

const getReviewsForUser = (userId) => {
  return api.get(`/reviews/user/${userId}`);
};

const reviewService = {
  postReview,
  getReviewsForUser,
};

export default reviewService;