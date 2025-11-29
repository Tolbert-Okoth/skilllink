import React from 'react';
import { Navbar, Nav, NavDropdown, Container, Image, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import { useNotifications } from '../../context/NotificationContext.js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBriefcase,
  faUserCircle,
  faSignOutAlt,
  faTachometerAlt,
  faSignInAlt,
  faUserPlus,
  faEdit,
  faEnvelope,
  faBell,
} from '@fortawesome/free-solid-svg-icons';

const BACKEND_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const AppNavbar = () => {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // 🛠️ ROBUST IMAGE URL GENERATOR
  const getProfileSource = () => {
    if (!user || !user.Profile) return null;

    const path = user.Profile.profilePhotoUrl;
    
    // Default Avatar (Initials)
    const defaultAvatar = `https://ui-avatars.com/api/?name=${user.Profile.firstName}+${user.Profile.lastName}&background=0d47a1&color=fff&size=50`;

    if (!path) return defaultAvatar;

    // DEBUG: Print exactly what is in the database
    console.log("Navbar Image Path from DB:", path);

    // Case 1: It is a Full URL (Cloudinary)
    if (path.startsWith('http') || path.startsWith('https')) {
      return path;
    }

    // Case 2: It is a Local File (starts with 'uploads/' or '\uploads\')
    // We normalize slashes first
    let cleanPath = path.replace(/\\/g, '/');
    if (cleanPath.includes('uploads/')) {
        // Ensure it starts with '/' for the URL join
        if (!cleanPath.startsWith('/')) {
            cleanPath = `/${cleanPath}`;
        }
        return `${BACKEND_URL}${cleanPath}`;
    }

    // Case 3: It is a partial Cloudinary ID or unknown format
    // If we don't recognize it, showing a broken link is bad. 
    // Fallback to the default avatar immediately.
    console.warn("Unknown image path format, falling back to default:", path);
    return defaultAvatar;
  };

  let profileIcon;
  
  if (user && user.Profile) {
    const imgSrc = getProfileSource();
    
    profileIcon = (
      <Image 
        src={imgSrc} 
        roundedCircle 
        style={{ width: '30px', height: '30px', objectFit: 'cover', marginRight: '8px' }}
        // Final Safety Net: If the browser fails to load the URL, switch to default
        onError={(e) => {
            console.log("Failed to load image, switching to default.");
            e.target.onerror = null; 
            e.target.src = `https://ui-avatars.com/api/?name=${user.Profile.firstName}+${user.Profile.lastName}&background=0d47a1&color=fff&size=50`;
        }}
      />
    );
  } else {
    profileIcon = <FontAwesomeIcon icon={faUserCircle} className="me-1" />;
  }

  return (
    <Navbar bg="primary" variant="dark" expand="lg" sticky="top">
      <Container>
        <Navbar.Brand as={Link} to="/">
          <FontAwesomeIcon icon={faBriefcase} /> SkillLink
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/jobs">
              Browse Jobs
            </Nav.Link>
            
            {user && (
              <Nav.Link as={Link} to="/messages">
                <FontAwesomeIcon icon={faEnvelope} className="me-1" />
                Messages
              </Nav.Link>
            )}
          </Nav>
          <Nav>
            {user ? (
              <>
                <Nav.Link as={Link} to="/notifications" className="position-relative me-2">
                  <FontAwesomeIcon icon={faBell} size="lg" />
                  {unreadCount > 0 && (
                    <Badge 
                      pill 
                      bg="danger"
                      className="position-absolute top-0 start-100 translate-middle"
                      style={{ fontSize: '0.6rem', padding: '0.3em 0.5em' }}
                    >
                      {unreadCount}
                      <span className="visually-hidden">unread notifications</span>
                    </Badge>
                  )}
                </Nav.Link>

                <NavDropdown
                  title={
                    <div className="d-inline-flex align-items-center">
                      {profileIcon}
                      <span>{user.Profile?.firstName || user.email}</span>
                    </div>
                  }
                  id="basic-nav-dropdown"
                  align="end"
                >
                  <NavDropdown.Item as={Link} to="/dashboard">
                    <FontAwesomeIcon icon={faTachometerAlt} className="me-2" />
                    Dashboard
                  </NavDropdown.Item>
                  <NavDropdown.Item as={Link} to={`/profile/${user.id}`}>
                    <FontAwesomeIcon icon={faUserCircle} className="me-2" />
                    View Profile
                  </NavDropdown.Item>
                  <NavDropdown.Item as={Link} to="/profile/edit">
                    <FontAwesomeIcon icon={faEdit} className="me-2" />
                    Edit Profile
                  </NavDropdown.Item>
                  <NavDropdown.Divider />
                  <NavDropdown.Item onClick={handleLogout} className="text-danger">
                    <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                    Logout
                  </NavDropdown.Item>
                </NavDropdown>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login">
                  <FontAwesomeIcon icon={faSignInAlt} className="me-1" />
                  Login
                </Nav.Link>
                <Nav.Link as={Link} to="/register">
                  <FontAwesomeIcon icon={faUserPlus} className="me-1" />
                  Sign Up
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default AppNavbar;