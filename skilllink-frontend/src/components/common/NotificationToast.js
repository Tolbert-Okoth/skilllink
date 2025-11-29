import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Image } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell } from '@fortawesome/free-solid-svg-icons';

const BACKEND_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

// This is the component that renders inside the react-toastify pop-up
const NotificationToast = ({ notification }) => {
  const navigate = useNavigate();
  
  const defaultAvatar = `https://ui-avatars.com/api/?name=?&background=0d47a1&color=fff&size=50`;
  let profileImage = defaultAvatar;

  if (notification.sender && notification.sender.Profile) {
    const senderProfile = notification.sender.Profile;
    profileImage = senderProfile.profilePhotoUrl
      ? `${BACKEND_URL}${senderProfile.profilePhotoUrl}`
      : `https://ui-avatars.com/api/?name=${senderProfile.firstName}+${senderProfile.lastName}&background=0d47a1&color=fff&size=50`;
  }

  const handleClick = () => {
    if (notification.link) {
      navigate(notification.link);
    }
  };

  return (
    <div onClick={handleClick} style={{ cursor: 'pointer' }}>
      <div className="d-flex align-items-center">
        <Image 
          src={profileImage}
          roundedCircle 
          style={{ width: '40px', height: '40px', objectFit: 'cover' }}
          className="me-3"
        />
        <div>
          <strong className="mb-0 text-primary">
            <FontAwesomeIcon icon={faBell} className="me-2" />
            New Notification
          </strong>
          <p className="mb-0" style={{ fontSize: '0.9rem' }}>
            {notification.message}
          </p>
        </div>
      </div>
    </div>
  );
};

export default NotificationToast;