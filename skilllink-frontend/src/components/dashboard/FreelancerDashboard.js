import React, { useState, useEffect } from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import { Card, Col, Row, Badge } from 'react-bootstrap';
import applicationService from '../../services/applicationService.js';
import LoadingSpinner from '../common/LoadingSpinner.js';
import MyActiveProjects from './MyActiveProjects.js'; // Import the projects component
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileAlt, faBriefcase, faDollarSign } from '@fortawesome/free-solid-svg-icons';

// Placeholder component for "My Applications"
const MyApplicationList = ({ applications }) => (
  <>
    <h3>My Applications</h3>
    {applications.length === 0 ? (
      <p>You have not applied to any jobs yet.</p>
    ) : (
      applications.map(app => (
        <Card key={app.id} className="mb-3">
          <Card.Body>
            <Card.Title>{app.Job.title}</Card.Title>
            <Badge bg={app.status === 'accepted' ? 'success' : app.status === 'rejected' ? 'danger' : 'warning'} pill>
              {app.status}
            </Badge>
            <Card.Text className="mt-2">My Bid: ${app.bidAmount}</Card.Text>
          </Card.Body>
        </Card>
      ))
    )}
  </>
);

// Placeholder component for the main overview
const FreelancerOverview = ({ stats }) => (
  <>
    <h3>Freelancer Overview</h3>
    <Row className="g-4">
      <Col md={4}>
        <Card className="text-center shadow-sm">
          <Card.Body>
            <FontAwesomeIcon icon={faFileAlt} size="3x" className="text-primary mb-3" />
            <Card.Title>{stats.pendingApplications}</Card.Title>
            <Card.Text>Pending Applications</Card.Text>
          </Card.Body>
        </Card>
      </Col>
      <Col md={4}>
        <Card className="text-center shadow-sm">
          <Card.Body>
            <FontAwesomeIcon icon={faBriefcase} size="3x" className="text-primary mb-3" />
            <Card.Title>{stats.activeProjects}</Card.Title>
            <Card.Text>Active Projects</Card.Text>
          </Card.Body>
        </Card>
      </Col>
      <Col md={4}>
        <Card className="text-center shadow-sm">
          <Card.Body>
            <FontAwesomeIcon icon={faDollarSign} size="3x" className="text-primary mb-3" />
            <Card.Title>${stats.totalEarned}</Card.Title>
            <Card.Text>Total Earned (Mock)</Card.Text>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  </>
);


const FreelancerDashboard = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await applicationService.getMyApplications();
        setApplications(res.data);
      } catch (err) {
        setError('Failed to fetch applications');
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <p className="text-danger">{error}</p>;

  // Calculate stats based on the fetched applications
  const stats = {
    pendingApplications: applications.filter(a => a.status === 'pending').length,
    activeProjects: applications.filter(a => a.status === 'accepted' && a.Job.status === 'in_progress').length,
    totalEarned: 0 // Mock data
  };

  return (
    <Routes>
      <Route index element={<FreelancerOverview stats={stats} />} />
      <Route path="my-applications" element={<MyApplicationList applications={applications} />} />
      <Route path="my-projects" element={<MyActiveProjects />} />
      {/* Add routes for 'earnings' here */}
      <Route path="*" element={<Outlet />} />
    </Routes>
  );
};

export default FreelancerDashboard;