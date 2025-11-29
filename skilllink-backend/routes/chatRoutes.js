const express = require('express');
const router = express.Router();
const {
  getConversations,
  getMessages,
  sendMessage,
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

// All chat routes are protected
router.use(protect);

router.route('/conversations').get(getConversations);

router
  .route('/conversations/:conversationId/messages')
  .get(getMessages)
  .post(sendMessage);

module.exports = router;