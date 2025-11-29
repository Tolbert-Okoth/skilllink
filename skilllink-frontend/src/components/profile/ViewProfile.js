import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Row, Col, Image, Badge, Button } from 'react-bootstrap';
import profileService from '../../services/profileService.js';
import LoadingSpinner from '../common/LoadingSpinner.js';
import AlertMessage from '../common/AlertMessage.js';
import AddPortfolioModal from './AddPortfolioModal.js';
import useAuth from '../../hooks/useAuth.js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMapMarkerAlt, faDollarSign, faEnvelope, faPlus, faTrash, faExternalLinkAlt } from '@fortawesome/free-solid-svg-icons';

const BACKEND_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const ViewProfile = () => {
  const { userId } = useParams();
  const { user: authUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  
  const fetchProfile = async () => {
    try {
      const { data } = await profileService.getProfileByUserId(userId);
      setProfile(data);
    } catch (err) {
      console.error("Failed to fetch profile", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [userId]);

  const handleDeleteItem = async (itemId) => {
    if (window.confirm('Delete this portfolio item?')) {
      try {
        await profileService.deletePortfolioItem(itemId);
        fetchProfile();
      } catch (err) {
        alert('Failed to delete item');
      }
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!profile) return <AlertMessage variant="warning">Profile not found.</AlertMessage>;

  // 👈 === SAME FIX HERE ===
  const getImageUrl = (path) => {
    if (!path) return `https://ui-avatars.com/api/?name=${profile.firstName}+${profile.lastName}&background=0d47a1&color=fff&size=150`;
    
    // Check for full URL first
    if (path.startsWith('http') || path.startsWith('https')) {
      return path;
    }

    let cleanPath = path.replace(/\\/g, '/');
    if (!cleanPath.startsWith('/')) cleanPath = `/${cleanPath}`;
    return `${BACKEND_URL}${cleanPath}`;
  };
  // === END FIX ===

  const profileImage = getImageUrl(profile.profilePhotoUrl);
  const isOwner = authUser && authUser.id === profile.userId;

  return (
    <>
      <Card className="shadow-sm mb-4">
        <Card.Body>
          <Row>
            <Col md={3} className="text-center">
              <Image 
                src={profileImage}
                roundedCircle 
                className="mb-3"
                style={{ width: '150px', height: '150px', objectFit: 'cover' }}
                onError={(e) => {
                    e.target.onerror = null; 
                    e.target.src = `https://ui-avatars.com/api/?name=${profile.firstName}+${profile.lastName}&background=0d47a1&color=fff&size=150`;
                }}
              />
              <h4>{profile.firstName} {profile.lastName}</h4>
              <p className="text-muted">{profile.User.role === 'freelancer' ? 'Freelancer' : 'Client'}</p>
            </Col>
            <Col md={9}>
              <h5 className="text-primary">About Me</h5>
              <p>{profile.bio || 'No biography provided.'}</p>
              <hr />
              <Row>
                <Col md={6}>
                  <p><FontAwesomeIcon icon={faEnvelope} className="me-2 text-primary" /> {profile.User.email}</p>
                  <p><FontAwesomeIcon icon={faMapMarkerAlt} className="me-2 text-primary" /> {profile.location || 'Not specified'}</p>
                </Col>
                {profile.User.role === 'freelancer' && (
                  <Col md={6}>
                    <p><FontAwesomeIcon icon={faDollarSign} className="me-2 text-primary" /> ${profile.hourlyRate || 'N/A'} / hour</p>
                  </Col>
                )}
              </Row>
              {profile.User.role === 'freelancer' && (
                <>
                  <hr />
                  <h5 className="text-primary">Skills</h5>
                  <div>
                    {profile.skills && profile.skills.length > 0 ? (
                      profile.skills.map((skill, index) => (
                        <Badge key={index} pill bg="primary" className="me-2 p-2">
                          {skill}
                        </Badge>
                      ))
                    ) : (
                      <p>No skills listed.</p>
                    )}
                  </div>
                </>
              )}
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {profile.User.role === 'freelancer' && (
        <Card className="shadow-sm">
          <Card.Header className="d-flex justify-content-between align-items-center">
            <h4 className="mb-0">Portfolio</h4>
            {isOwner && (
              <Button size="sm" onClick={() => setShowAddModal(true)}>
                <FontAwesomeIcon icon={faPlus} className="me-1" /> Add Project
              </Button>
            )}
          </Card.Header>
          <Card.Body>
            {profile.portfolio && profile.portfolio.length > 0 ? (
              <Row>
                {profile.portfolio.map(item => (
                  <Col md={4} key={item.id} className="mb-4">
                    <Card className="h-100">
                      <div style={{ height: '200px', overflow: 'hidden' }}>
                        <Card.Img 
                          variant="top" 
                          src={getImageUrl(item.imageUrl)} 
                          style={{ objectFit: 'cover', height: '100%', width: '100%' }}
                        />
                      </div>
                      <Card.Body>
                        <Card.Title>{item.title}</Card.Title>
                        <Card.Text className="small text-muted">{item.description}</Card.Text>
                        {item.projectLink && (
                          <a href={item.projectLink} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-primary">
                            <FontAwesomeIcon icon={faExternalLinkAlt} className="me-1" /> View Project
                          </a>
                        )}
                      </Card.Body>
                      {isOwner && (
                        <Card.Footer className="bg-white border-top-0 text-end">
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            onClick={() => handleDeleteItem(item.id)}
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </Button>
                        </Card.Footer>
                      )}
                    </Card>
                  </Col>
                ))}
              </Row>
            ) : (
              <p className="text-muted text-center py-4">No portfolio items yet.</p>
            )}
          </Card.Body>
        </Card>
      )}
      
      <AddPortfolioModal 
        show={showAddModal} 
        handleClose={() => setShowAddModal(false)}
        onSuccess={fetchProfile}
      />
    </>
  );
};

export default ViewProfile;