import React, { useState } from 'react';
import { Card, Col, Row, Button, Image, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import applicationService from '../../services/applicationService.js';
import AlertMessage from '../common/AlertMessage.js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDollarSign, faUser } from '@fortawesome/free-solid-svg-icons';

const BACKEND_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const ApplicantCard = ({ application, onStatusChange }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { freelancer, coverLetter, bidAmount, status, id: appId } = application;
  const profile = freelancer.Profile;

  // 👈 === UPDATED IMAGE LOGIC ===
  const getImageUrl = (path) => {
    if (!path) return `https://ui-avatars.com/api/?name=${profile.firstName}+${profile.lastName}&background=0d47a1&color=fff&size=80`;
    if (path.startsWith('http')) return path; // Cloudinary
    return `${BACKEND_URL}${path}`; // Local
  };

  const profileImage = getImageUrl(profile.profilePhotoUrl);
  // === END OF UPDATE ===

  const handleAction = async (newStatus) => {
    setLoading(true);
    setError('');
    try {
      await applicationService.updateApplicationStatus(appId, newStatus);
      onStatusChange(appId, newStatus);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${newStatus} application.`);
    }
    setLoading(false);
  };

  return (
    <Card className="mb-3 shadow-sm">
      <Card.Body>
        <Row>
          <Col md={2} className="text-center">
            <Image 
              src={profileImage} 
              roundedCircle 
              style={{ width: '80px', height: '80px', objectFit: 'cover' }} 
            />
            <h5 className="mt-2 mb-0">
              <Link to={`/profile/${freelancer.id}`} className="text-decoration-none">
                {profile.firstName} {profile.lastName}
              </Link>
            </h5>
            <small className="text-muted">
              <FontAwesomeIcon icon={faUser} /> Freelancer
            </small>
          </Col>
          
          <Col md={7}>
            <h6>Cover Letter</h6>
            <p style={{ whiteSpace: 'pre-wrap' }}>{coverLetter}</p>
            {error && <AlertMessage variant="danger" className="mt-2">{error}</AlertMessage>}
          </Col>

          <Col md={3} className="text-end d-flex flex-column justify-content-between">
            <div>
              <h5 className="text-primary">
                <FontAwesomeIcon icon={faDollarSign} />
                {bidAmount}
              </h5>
              <span className="text-muted">Bid Amount</span>
            </div>

            <div>
              {status === 'pending' ? (
                <>
                  <Button 
                    variant="danger" 
                    className="me-2" 
                    onClick={() => handleAction('rejected')}
                    disabled={loading}
                  >
                    Reject
                  </Button>
                  <Button 
                    variant="success" 
                    onClick={() => handleAction('accepted')}
                    disabled={loading}
                  >
                    Accept
                  </Button>
                </>
              ) : (
                <Badge 
                  bg={status === 'accepted' ? 'success' : 'danger'} 
                  className="p-2 fs-6 text-capitalize"
                >
                  {status}
                </Badge>
              )}
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
};

export default ApplicantCard;