const asyncHandler = require('express-async-handler');
const { Op } = require('sequelize');
const { 
  Conversation, 
  Message, 
  User, 
  Profile, 
  Application, 
  Job 
} = require('../models');
const { createNotification } = require('../utils/notificationService'); // 👈 IMPORT

// @desc    Get all conversations for the logged-in user
// @route   GET /api/v1/chat/conversations
// @access  Private
const getConversations = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const conversations = await Conversation.findAll({
    include: [
      {
        model: Application,
        required: true,
        include: [
          {
            model: Job,
            required: true,
            attributes: ['title', 'clientId'],
            include: [{
              model: User,
              as: 'client',
              attributes: ['id', 'email'],
              include: [{ model: Profile, attributes: ['firstName', 'lastName', 'profilePhotoUrl'] }]
            }]
          },
          {
            model: User,
            as: 'freelancer',
            required: true,
            attributes: ['id', 'email'],
            include: [{ model: Profile, attributes: ['firstName', 'lastName', 'profilePhotoUrl'] }]
          }
        ]
      }
    ],
    where: {
      [Op.or]: [
        { '$Application.freelancerId$': userId },
        { '$Application.Job.clientId$': userId }
      ]
    },
    order: [['updatedAt', 'DESC']]
  });
  res.status(200).json(conversations);
});

// @desc    Get all messages for a specific conversation
// @route   GET /api/v1/chat/conversations/:conversationId/messages
// @access  Private
const getMessages = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  const messages = await Message.findAll({
    where: { conversationId },
    include: [
      {
        model: User,
        as: 'sender',
        attributes: ['id'],
        include: [{ model: Profile, attributes: ['firstName', 'lastName', 'profilePhotoUrl'] }]
      }
    ],
    order: [['createdAt', 'ASC']]
  });
  res.status(200).json(messages);
});

// @desc    Send a new message
// @route   POST /api/v1/chat/conversations/:conversationId/messages
// @access  Private
const sendMessage = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  const { content } = req.body;
  const senderId = req.user.id;
  const io = req.app.get('socketio'); // 👈 GET SOCKETS

  if (!content) { res.status(400); throw new Error('Message content cannot be empty'); }

  const conversation = await Conversation.findByPk(conversationId, {
    include: [{
      model: Application,
      include: [
        { model: Job, attributes: ['clientId', 'title'] },
        { model: User, as: 'freelancer', attributes: ['id'] }
      ]
    }]
  });

  if (!conversation) { res.status(404); throw new Error('Conversation not found'); }

  let message = await Message.create({
    conversationId,
    senderId,
    content
  });

  message = await Message.findByPk(message.id, {
    include: [
      {
        model: User,
        as: 'sender',
        attributes: ['id'],
        include: [{ model: Profile, attributes: ['firstName', 'lastName', 'profilePhotoUrl'] }]
      }
    ]
  });

  await Conversation.update({ updatedAt: new Date() }, { where: { id: conversationId } });

  // 👈 CREATE NOTIFICATION
  const job = conversation.Application.Job;
  const freelancer = conversation.Application.freelancer;
  const receiverId = senderId === job.clientId ? freelancer.id : job.clientId;
  const senderName = req.user.Profile?.firstName || 'A user';

  await createNotification(
    io,
    receiverId,
    'NEW_MESSAGE',
    `${senderName} sent you a message about "${job.title}".`,
    `/messages`,
    senderId
  );
  // === END ===

  res.status(201).json(message);
});

module.exports = {
  getConversations,
  getMessages,
  sendMessage,
};