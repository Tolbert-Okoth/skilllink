import api from './api.js';

// Get a list of all conversations for the logged-in user
const getConversations = () => {
  return api.get('/chat/conversations');
};

// Get all messages for a specific conversation
const getMessages = (conversationId) => {
  return api.get(`/chat/conversations/${conversationId}/messages`);
};

// Send a new message (saved to DB)
const sendMessage = (conversationId, content) => {
  return api.post(`/chat/conversations/${conversationId}/messages`, { content });
};

const chatService = {
  getConversations,
  getMessages,
  sendMessage,
};

export default chatService;