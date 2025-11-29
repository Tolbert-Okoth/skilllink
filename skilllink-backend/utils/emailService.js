const nodemailer = require('nodemailer');
const logger = require('./logger');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Verify connection configuration
transporter.verify(function (error, success) {
  if (error) {
    logger.error('Email Server Connection Error: ' + error);
  } else {
    logger.info('Email Server is ready to send messages');
  }
});

/**
 * Helper to wrap content in a nice HTML template
 */
const getHtmlTemplate = (title, bodyContent, buttonLink = null, buttonText = '') => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h2 style="color: #0d47a1;">SkillLink</h2>
      </div>
      <div style="background-color: #ffffff; padding: 20px;">
        <h3 style="color: #333;">${title}</h3>
        <p style="color: #555; line-height: 1.6;">${bodyContent}</p>
        
        ${buttonLink ? `
          <div style="text-align: center; margin: 30px 0;">
            <a href="${buttonLink}" style="background-color: #0d47a1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">
              ${buttonText}
            </a>
          </div>
        ` : ''}
        
        <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="color: #999; font-size: 12px; text-align: center;">
          © ${new Date().getFullYear()} SkillLink Freelance Marketplace. All rights reserved.
        </p>
      </div>
    </div>
  `;
};

const sendEmail = async (to, subject, html) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: to,
    subject: subject,
    html: html,
  };

  try {
    await transporter.sendMail(mailOptions);
    logger.info(`Email sent to ${to}`);
  } catch (error) {
    logger.error('Error sending email: ' + error.message);
  }
};

const sendVerificationEmail = async (email, token) => {
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
  const subject = 'Verify Your SkillLink Account';
  const html = getHtmlTemplate(
    'Welcome to SkillLink!',
    'Thank you for joining. Please verify your email address to get started.',
    verificationUrl,
    'Verify Email'
  );

  await sendEmail(email, subject, html);
};

const sendPasswordResetEmail = async (email, token) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;
  const subject = 'SkillLink Password Reset Request';
  const html = getHtmlTemplate(
    'Password Reset',
    'You requested a password reset. Click the button below to set a new password. If you did not request this, please ignore this email.',
    resetUrl,
    'Reset Password'
  );

  await sendEmail(email, subject, html);
};

// 👈 === NEW: WELCOME EMAIL ===
const sendWelcomeEmail = async (email, name) => {
  const dashboardUrl = `${process.env.FRONTEND_URL}/login`;
  const subject = 'Welcome to SkillLink!';
  const html = getHtmlTemplate(
    `Hello ${name}!`,
    'We are excited to have you on board. SkillLink is the best place to find work or hire talent. Complete your profile today to get started.',
    dashboardUrl,
    'Go to Dashboard'
  );

  await sendEmail(email, subject, html);
};
// === END ===

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail, // Export
};