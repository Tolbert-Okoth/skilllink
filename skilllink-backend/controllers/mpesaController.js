const asyncHandler = require('express-async-handler');
const { initiateSTKPush } = require('../utils/darajaService');
const { Job, Application, Payment } = require('../models');
const logger = require('../utils/logger');

// @desc    Initiate M-Pesa STK Push
// @route   POST /api/v1/mpesa/initiate-stk
// @access  Private (Client)
const initiateSTK = asyncHandler(async (req, res) => {
  const { jobId, phoneNumber } = req.body;
  const clientId = req.user.id;

  if (!jobId || !phoneNumber) {
    res.status(400);
    throw new Error('Job ID and Phone Number are required');
  }

  // 1. Find the job and amount
  const job = await Job.findByPk(jobId, {
    include: [{
      model: Application,
      as: 'applications',
      where: { status: 'accepted' },
      required: true,
    }],
  });

  if (!job) {
    res.status(404);
    throw new Error('Accepted job not found');
  }
  if (job.clientId !== clientId) {
    res.status(403);
    throw new Error('User not authorized for this job');
  }

  const amount = job.budget;
  const freelancerId = job.applications[0].freelancerId;

  // 2. Initiate STK Push
  const darajaResponse = await initiateSTKPush(phoneNumber, amount, `Job_${job.id.substring(0, 8)}`);
  
  const { CheckoutRequestID, ResponseCode, ResponseDescription, CustomerMessage } = darajaResponse;

  if (ResponseCode === '0') {
    // 3. Create a pending Payment record
    // We use the CheckoutRequestID as the 'stripePaymentIntentId' for M-Pesa
    await Payment.create({
      jobId,
      clientId,
      freelancerId,
      amount,
      stripePaymentIntentId: CheckoutRequestID, // Storing M-Pesa ID here
      status: 'pending',
      currency: 'kes', // Assuming KES for M-Pesa
    });
    
    res.status(200).json({
      message: CustomerMessage,
      checkoutRequestID: CheckoutRequestID,
    });
  } else {
    throw new Error(ResponseDescription || 'M-Pesa payment failed to start');
  }
});

// @desc    M-Pesa STK Callback
// @route   POST /api/v1/mpesa/stk-callback
// @access  Public (from Daraja)
const mpesaSTKCallback = asyncHandler(async (req, res) => {
  const callbackData = req.body;
  logger.info('Received M-Pesa STK Callback:', JSON.stringify(callbackData));

  // Check if it's a successful payment
  if (callbackData.Body.stkCallback.ResultCode === 0) {
    // Payment was successful
    const checkoutRequestID = callbackData.Body.stkCallback.CheckoutRequestID;
    const callbackMetadata = callbackData.Body.stkCallback.CallbackMetadata.Item;
    
    const mpesaReceiptNumber = callbackMetadata.find(item => item.Name === 'MpesaReceiptNumber')?.Value;
    const amountPaid = callbackMetadata.find(item => item.Name === 'Amount')?.Value;

    // Find the payment in our DB and update it
    const payment = await Payment.findOne({
      where: { stripePaymentIntentId: checkoutRequestID },
    });

    if (payment) {
      payment.status = 'succeeded';
      payment.mpesaReceiptNumber = mpesaReceiptNumber; // Assuming you add this column
      await payment.save();
      
      logger.info(`Payment ${payment.id} for ${amountPaid} KES marked as succeeded.`);
      // TODO: Add logic to release funds to freelancer
    }
  } else {
    // Payment failed
    const checkoutRequestID = callbackData.Body.stkCallback.CheckoutRequestID;
    const resultDesc = callbackData.Body.stkCallback.ResultDesc;
    
    await Payment.update(
      { status: 'failed', mpesaResultDesc: resultDesc }, // Assuming you add this column
      { where: { stripePaymentIntentId: checkoutRequestID } }
    );
    logger.warn(`Payment failed for ${checkoutRequestID}: ${resultDesc}`);
  }

  // Send a success response back to Safaricom
  res.status(200).json({
    ResultCode: 0,
    ResultDesc: "Accepted",
  });
});

module.exports = {
  initiateSTK,
  mpesaSTKCallback,
};