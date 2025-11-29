import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import chatService from '../services/chatService.js';
import LoadingSpinner from '../components/common/LoadingSpinner.js';
import ChatWindow from '../components/chat/ChatWindow.js';
import ConversationList from '../components/chat/ConversationList.js';
import { useSocket } from '../context/SocketContext.js'; // Import useSocket

const ChatPage = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const socket = useSocket(); // Get socket from context

  // Fetch all of the user's conversations
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setLoading(true);
        const res = await chatService.getConversations();
        setConversations(res.data);
      } catch (err) {
        setError('Failed to fetch conversations.');
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, []);

  // Join socket rooms for all conversations
  useEffect(() => {
    if (socket && conversations.length > 0) {
      conversations.forEach(convo => {
        socket.emit('joinRoom', convo.id);
      });
    }
  }, [socket, conversations]);

  const handleSelectConversation = (convo) => {
    setSelectedConversation(convo);
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <p className="text-danger">{error}</p>;

  return (
    <Container fluid>
      <Row>
        <Col md={4}>
          <ConversationList
            conversations={conversations}
            onSelect={handleSelectConversation}
            selectedId={selectedConversation?.id}
          />
        </Col>
        <Col md={8}>
          <Card style={{ height: 'calc(100vh - 150px)' }}>
            {selectedConversation ? (
              <ChatWindow
                key={selectedConversation.id} // Re-mount component on change
                conversation={selectedConversation}
              />
            ) : (
              <Card.Body className="d-flex justify-content-center align-items-center">
                <p className="text-muted">Select a conversation to start chatting</p>
              </Card.Body>
            )}
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ChatPage;   