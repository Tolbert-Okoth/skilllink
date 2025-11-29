import React from 'react';
import { useNotifications } from '../context/NotificationContext.js';
import { Container, Card, ListGroup, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner.js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckDouble } from '@fortawesome/free-solid-svg-icons';

const NotificationsPage = () => {
  const { notifications, markAsRead, markAllAsRead, unreadCount } = useNotifications();

  if (!notifications) {
    return <LoadingSpinner />;
  }

  return (
    <Container>
      <Card className="shadow-sm">
        <Card.Header className="d-flex justify-content-between align-items-center">
          <h3 className="mb-0">Notifications</h3>
          {unreadCount > 0 && (
            <Button 
              variant="outline-primary" 
              size="sm"
              onClick={markAllAsRead}
            >
              <FontAwesomeIcon icon={faCheckDouble} className="me-2" />
              Mark All as Read
            </Button>
          )}
        </Card.Header>
        <ListGroup variant="flush">
          {notifications.length === 0 ? (
            <ListGroup.Item>You have no notifications.</ListGroup.Item>
          ) : (
            notifications.map(noti => (
              <ListGroup.Item
                key={noti.id}
                as={Link}
                to={noti.link || '#'}
                onClick={() => !noti.isRead && markAsRead(noti.id)}
                className={`d-flex justify-content-between align-items-center ${!noti.isRead ? 'bg-light fw-bold' : ''}`}
              >
                <div>
                  <p className="mb-1">{noti.message}</p>
                  <small className="text-muted">
                    {new Date(noti.createdAt).toLocaleString()}
                  </small>
                </div>
                {!noti.isRead && (
                  <Badge bg="primary" pill>New</Badge>
                )}
              </ListGroup.Item>
            ))
          )}
        </ListGroup>
      </Card>
    </Container>
  );
};

export default NotificationsPage;