const asyncHandler = require('express-async-handler');
const { Notification, User, Profile } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all notifications for the logged-in user
// @route   GET /api/v1/notifications
// @access  Private
const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.findAll({
    where: { userId: req.user.id },
    order: [['createdAt', 'DESC']],
    include: [{
      model: User,
      as: 'sender',
      attributes: ['id'],
      include: [{ model: Profile, attributes: ['firstName', 'lastName', 'profilePhotoUrl'] }]
    }]
  });

  res.status(200).json(notifications);
});

// @desc    Mark a notification as read
// @route   PUT /api/v1/notifications/:id/read
// @access  Private
const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findByPk(req.params.id);

  if (!notification) {
    res.status(404);
    throw new Error('Notification not found');
  }

  // Check if this notification belongs to the user
  if (notification.userId !== req.user.id) {
    res.status(403);
    throw new Error('User not authorized');
  }

  notification.isRead = true;
  await notification.save();

  res.status(200).json(notification);
});

// @desc    Mark all notifications as read
// @route   PUT /api/v1/notifications/read-all
// @access  Private
const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.update(
    { isRead: true },
    { where: { userId: req.user.id, isRead: false } }
  );

  res.status(200).json({ message: 'All notifications marked as read' });
});

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
};