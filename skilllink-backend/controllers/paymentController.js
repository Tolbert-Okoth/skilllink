const asyncHandler = require('express-async-handler');
const { Job, Application, Payment } = require('../models');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// @desc    Create Stripe Payment Intent
// @route   POST /api/v1/payments/create-payment-intent
// @access  Private (Client)
const createPaymentIntent = asyncHandler(async (req, res) => {
  const { jobId } = req.body;
  const clientId = req.user.id;

  // 1. Find the job and the accepted freelancer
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

  // 2. Check if user is the client for this job
  if (job.clientId !== clientId) {
    res.status(403);
    throw new Error('User not authorized to pay for this job');
  }

  const amount = job.budget; // Get amount from job budget
  const freelancerId = job.applications[0].freelancerId;
  
  // Stripe amounts are in cents (or lowest denominator)
  const amountInCents = Math.round(amount * 100);

  // 3. Create a Payment Intent with Stripe
  const paymentIntent = await stripe.paymentIntents.create({
    amount: amountInCents,
    currency: 'usd',
    automatic_payment_methods: {
      enabled: true,
    },
    // We can store our internal IDs in Stripe's metadata
    metadata: {
      jobId,
      clientId,
      freelancerId,
    },
  });

  // 4. Create a preliminary Payment record in our DB
  await Payment.create({
    jobId,
    clientId,
    freelancerId,
    amount,
    stripePaymentIntentId: paymentIntent.id,
    status: 'pending',
    currency: 'usd',
  });

  // 5. Send the client secret back to the frontend
  res.send({
    clientSecret: paymentIntent.client_secret,
  });
});

// @desc    Stripe Webhook Handler
// @route   POST /api/v1/payments/webhook
// @access  Public (Stripe server)
const stripeWebhook = asyncHandler(async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook signature verification failed.', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      console.log('PaymentIntent was successful!', paymentIntent.id);

      // Find the payment in our DB
      const payment = await Payment.findOne({
        where: { stripePaymentIntentId: paymentIntent.id },
      });

      if (payment) {
        // Update payment status
        payment.status = 'succeeded';
        await payment.save();

        // TODO: Add logic here to release funds to freelancer, e.g.,
        // await addFundsToFreelancerWallet(payment.freelancerId, payment.amount);
      }
      break;
    
    case 'payment_intent.payment_failed':
      const paymentIntentFailed = event.data.object;
      console.log('PaymentIntent failed.', paymentIntentFailed.id);
      
      await Payment.update(
        { status: 'failed' },
        { where: { stripePaymentIntentId: paymentIntentFailed.id } }
      );
      break;
    
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  // Return a 200 response to acknowledge receipt of the event
  res.json({ received: true });
});

module.exports = {
  createPaymentIntent,
  stripeWebhook,
};