import React, { useState, useEffect } from 'react';
import { Form, Button, Card, Row, Col } from 'react-bootstrap';
import profileService from '../../services/profileService.js';
import AlertMessage from '../common/AlertMessage.js';
import LoadingSpinner from '../common/LoadingSpinner.js';
import useAuth from '../../hooks/useAuth.js'; // 👈 IMPORT useAuth

// Location List
const locations = [
  "Remote",
  "Nairobi, Kenya",
  "Mombasa, Kenya",
  "Kisumu, Kenya",
  "New York, NY",
  "San Francisco, CA",
  "London, UK",
  "Berlin, Germany",
  "Lagos, Nigeria",
  "Global"
];

const EditProfile = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    bio: '',
    skills: '',
    hourlyRate: '',
    location: 'Remote',
  });
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { fetchUser } = useAuth(); // 👈 GET THE fetchUser FUNCTION

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await profileService.getMyProfile();
        setFormData({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          bio: data.bio || '',
          skills: data.skills ? data.skills.join(', ') : '',
          hourlyRate: data.hourlyRate || '',
          location: data.location || 'Remote',
        });
      } catch (err) {
        setError('Failed to load profile.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const profileData = new FormData();
    profileData.append('firstName', formData.firstName);
    profileData.append('lastName', formData.lastName);
    profileData.append('bio', formData.bio);
    profileData.append('skills', formData.skills.split(',').map(s => s.trim()));
    profileData.append('hourlyRate', formData.hourlyRate);
    profileData.append('location', formData.location);

    if (profilePhoto) {
      profileData.append('profilePhoto', profilePhoto);
    }
    if (resume) {
      profileData.append('resume', resume);
    }

    try {
      await profileService.updateMyProfile(profileData);
      setSuccess('Profile updated successfully!');
      await fetchUser(); // 👈 CALL fetchUser() AFTER SUCCESS
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <Card className="shadow-sm">
      <Card.Header as="h4">Edit Your Profile</Card.Header>
      <Card.Body>
        {error && <AlertMessage variant="danger">{error}</AlertMessage>}
        {success && <AlertMessage variant="success">{success}</AlertMessage>}
        <Form onSubmit={handleSubmit}>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="firstName">
                <Form.Label>First Name</Form.Label>
                <Form.Control
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="lastName">
                <Form.Label>Last Name</Form.Label>
                <Form.Control
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3" controlId="bio">
            <Form.Label>Bio</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Tell us about yourself..."
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="skills">
            <Form.Label>Skills (Comma-separated)</Form.Label>
            <Form.Control
              type="text"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="e.g., React, Node.js, UI/UX Design"
            />
          </Form.Group>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="hourlyRate">
                <Form.Label>Hourly Rate ($)</Form.Label>
                <Form.Control
                  type="number"
                  name="hourlyRate"
                  value={formData.hourlyRate}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="location">
                <Form.Label>Location</Form.Label>
                <Form.Select
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                >
                  {locations.map((loc, index) => (
                    <option key={index} value={loc}>
                      {loc}
                    </option>
                  ))}
                  <option value="Other">Other (Not Listed)</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="profilePhoto">
                <Form.Label>Profile Photo</Form.Label>
                <Form.Control
                  type="file"
                  onChange={(e) => setProfilePhoto(e.target.files[0])}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="resume">
                <Form.Label>Resume (PDF)</Form.Label>
                <Form.Control
                  type="file"
                  onChange={(e) => setResume(e.target.files[0])}
                />
              </Form.Group>
            </Col>
          </Row>

          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default EditProfile;