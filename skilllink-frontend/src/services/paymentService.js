import api from './api.js';

const createPaymentIntent = (jobId) => {
  return api.post('/payments/create-payment-intent', { jobId });
};

// 👈 === ADD NEW FUNCTION ===
const initiateMpesaSTK = (jobId, phoneNumber) => {
  return api.post('/mpesa/initiate-stk', { jobId, phoneNumber });
};
// === END OF NEW FUNCTION ===

const paymentService = {
  createPaymentIntent,
  initiateMpesaSTK, // 👈 EXPORT IT
};

export default paymentService;