import React from 'react';
import { ListGroup, Image } from 'react-bootstrap';
import useAuth from '../../hooks/useAuth.js';

const BACKEND_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const ConversationList = ({ conversations, onSelect, selectedId }) => {
  const { user } = useAuth();

  return (
    <ListGroup variant="flush">
      {conversations.map(convo => {
        // Determine the 'other' user in the chat
        const application = convo.Application;
        const isClient = user.id === application.Job.clientId;
        const otherUser = isClient ? application.freelancer : application.Job.client;
        const otherUserProfile = otherUser.Profile;
        
        const defaultAvatar = `https://ui-avatars.com/api/?name=${otherUserProfile.firstName}+${otherUserProfile.lastName}&background=0d47a1&color=fff&size=50`;
        const profileImage = otherUserProfile.profilePhotoUrl
          ? `${BACKEND_URL}${otherUserProfile.profilePhotoUrl}`
          : defaultAvatar;

        return (
          <ListGroup.Item
            key={convo.id}
            action
            onClick={() => onSelect(convo)}
            active={convo.id === selectedId}
          >
            <div className="d-flex align-items-center">
              <Image 
                src={profileImage}
                roundedCircle
                style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                className="me-3"
              />
              <div>
                <h6 className="mb-0">{otherUserProfile.firstName} {otherUserProfile.lastName}</h6>
                <small className="text-muted">{application.Job.title}</small>
              </div>
            </div>
          </ListGroup.Item>
        );
      })}
    </ListGroup>
  );
};

export default ConversationList;