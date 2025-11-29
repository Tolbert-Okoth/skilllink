const { Notification } = require('../models');

/**
 * Creates a notification and emits a socket event.
 * @param {object} io - The Socket.io instance.
 * @param {string} userId - The ID of the user to notify.
 * @param {string} type - The notification type (e.g., 'NEW_MESSAGE').
 * @param {string} message - The notification text.
 * @param {string} link - The frontend link to navigate to.
 * @param {string} [senderId] - The ID of the user who caused the notification.
 */
const createNotification = async (io, userId, type, message, link, senderId = null) => {
  try {
    // 1. Create notification in the database
    const notification = await Notification.create({
      userId,
      senderId,
      type,
      message,
      link,
    });

    // 2. Emit a real-time event to the specific user
    // We will make the user join a room named after their ID on connection
    if (io && userId) {
      io.to(userId).emit('new_notification', notification);
    }
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

module.exports = { createNotification };