import React, { useState, useEffect, useRef } from 'react';
import { Card, Form, Button, InputGroup, Image } from 'react-bootstrap';
import { useSocket } from '../../context/SocketContext.js';
import useAuth from '../../hooks/useAuth.js';
import chatService from '../../services/chatService.js';
import LoadingSpinner from '../common/LoadingSpinner.js';

const BACKEND_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const ChatWindow = ({ conversation }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const socket = useSocket();
  const chatEndRef = useRef(null); // To auto-scroll to bottom

  // Get conversation participants
  const application = conversation.Application;
  const isClient = user.id === application.Job.clientId;
  const otherUser = isClient ? application.freelancer : application.Job.client;
  
  // Fetch initial messages for this room
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true);
        const res = await chatService.getMessages(conversation.id);
        setMessages(res.data);
      } catch (err) {
        setError('Failed to load messages.');
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();
  }, [conversation.id]);

  // Set up socket listener for new messages
  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (message) => {
      // Check if the message belongs to this conversation
      if (message.conversationId === conversation.id) {
        setMessages(prev => [...prev, message]);
      }
    };

    socket.on('receiveMessage', handleReceiveMessage);

    // Clean up listener
    return () => {
      socket.off('receiveMessage', handleReceiveMessage);
    };
  }, [socket, conversation.id]);

  // Auto-scroll logic
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket) return;

    try {
      // 1. Save message to DB
      const res = await chatService.sendMessage(conversation.id, newMessage);
      const savedMessage = res.data;

      // 2. Emit message via socket
      socket.emit('sendMessage', {
        roomId: conversation.id,
        message: savedMessage,
      });

      setNewMessage('');
    } catch (err) {
      setError('Failed to send message.');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <>
      <Card.Header className="bg-light">
        <h6 className="mb-0">Chat with {otherUser.Profile.firstName}</h6>
        <small className="text-muted">{application.Job.title}</small>
      </Card.Header>

      <Card.Body style={{ overflowY: 'auto', flex: 1 }}>
        {error && <p className="text-danger">{error}</p>}
        {messages.map((msg) => {
          const isSender = msg.senderId === user.id;
          const senderProfile = isSender ? user.Profile : otherUser.Profile;
          const defaultAvatar = `https://ui-avatars.com/api/?name=${senderProfile.firstName}&size=30`;
          const profileImage = senderProfile.profilePhotoUrl
            ? `${BACKEND_URL}${senderProfile.profilePhotoUrl}`
            : defaultAvatar;

          return (
            <div
              key={msg.id}
              className={`d-flex mb-3 ${isSender ? 'justify-content-end' : ''}`}
            >
              <div className="d-flex">
                {!isSender && (
                  <Image 
                    src={profileImage}
                    roundedCircle 
                    style={{ width: '30px', height: '30px', objectFit: 'cover' }}
                    className="me-2"
                  />
                )}
                <div
                  className={`p-2 rounded ${isSender ? 'bg-primary text-white' : 'bg-light'}`}
                  style={{ maxWidth: '70%' }}
                >
                  {msg.content}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={chatEndRef} />
      </Card.Body>

      <Card.Footer>
        <Form onSubmit={handleSubmit}>
          <InputGroup>
            <Form.Control
              type="text"
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
            />
            <Button variant="primary" type="submit">Send</Button>
          </InputGroup>
        </Form>
      </Card.Footer>
    </>
  );
};

export default ChatWindow;