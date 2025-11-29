import React, { useState, useEffect } from 'react';
import { Card, Badge, Button, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import applicationService from '../../services/applicationService.js';
import jobService from '../../services/jobService.js';
import LoadingSpinner from '../common/LoadingSpinner.js';
import LeaveReviewModal from '../common/LeaveReviewModal.js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faStar, faPaperPlane, faComment } from '@fortawesome/free-solid-svg-icons';

const MyActiveProjects = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [loadingJobId, setLoadingJobId] = useState(null);
  const navigate = useNavigate();

  const fetchApplications = async () => {
    try {
      const res = await applicationService.getMyApplications();
      const activeProjects = res.data.filter(
        (app) => app.status === 'accepted' && (app.Job.status === 'in_progress' || app.Job.status === 'completed')
      );
      setApplications(activeProjects);
    } catch (err) {
      setError('Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchApplications();
  }, []);

  const handleDeliverWork = async (jobId) => {
    setLoadingJobId(jobId);
    setError('');
    try {
      await jobService.deliverJob(jobId);
      setApplications(prevApps => 
        prevApps.map(app => 
          app.jobId === jobId 
            ? { ...app, Job: { ...app.Job, isDelivered: true } } 
            : app
        )
      );
    } catch (err) {
      console.error("Failed to deliver work", err);
      const errorMsg = err.response?.data?.message || 'Failed to deliver work';
      if (errorMsg.includes('already been delivered')) {
         setError('Work has already been delivered for this job.');
      } else {
         setError(errorMsg);
      }
    } finally {
      setLoadingJobId(null);
    }
  };

  const openReviewModal = (jobId) => {
    setSelectedJobId(jobId);
    setShowReviewModal(true);
  };

  const handleCloseReviewModal = (isSuccess) => {
    setShowReviewModal(false);
    setSelectedJobId(null);
    if (isSuccess) {
      fetchApplications();
    }
  };

  const handleGoToChat = (conversationId) => {
    navigate('/messages');
  };

  if (loading) return <LoadingSpinner />;

  return (
    <>
      <h3>My Projects</h3>
      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}

      {applications.length === 0 ? (
        <p>You have no active or completed projects.</p>
      ) : (
        applications.map((app) => (
          <Card key={app.id} className="mb-3">
            <Card.Body>
              <Card.Title>
                <Link to={`/job/${app.jobId}`}>{app.Job.title}</Link>
              </Card.Title>

              {app.Job.status === 'in_progress' && !app.Job.isDelivered && (
                <Badge bg="success" pill>In Progress</Badge>
              )}
              {app.Job.status === 'in_progress' && app.Job.isDelivered && (
                <Badge bg="info" pill>Work Delivered</Badge>
              )}
              
              {/* === FIX: Changed bg="secondary" to bg="dark" === */}
              {app.Job.status === 'completed' && (
                <Badge bg="dark" pill>Completed</Badge>
              )}
              {/* === END FIX === */}
              
              <Card.Text className="mt-2">My Bid: ${app.bidAmount}</Card.Text>

              {app.Job.status === 'in_progress' && !app.Job.isDelivered && (
                <>
                  <Button 
                    variant="primary" 
                    size="sm"
                    className="me-2"
                    onClick={() => handleDeliverWork(app.jobId)}
                    disabled={loadingJobId === app.jobId}
                  >
                    <FontAwesomeIcon icon={faPaperPlane} className="me-1" />
                    {loadingJobId === app.jobId ? 'Delivering...' : 'Deliver'}
                  </Button>
                  <Button
                    variant="info"
                    size="sm"
                    onClick={() => handleGoToChat(app.Conversation?.id)}
                  >
                    <FontAwesomeIcon icon={faComment} className="me-1" />
                    Chat
                  </Button>
                </>
              )}
              {app.Job.status === 'in_progress' && app.Job.isDelivered && (
                <>
                  <Button variant="outline-success" size="sm" disabled className="me-2">
                    Waiting for Approval
                  </Button>
                  <Button
                    variant="info"
                    size="sm"
                    onClick={() => handleGoToChat(app.Conversation?.id)}
                  >
                    <FontAwesomeIcon icon={faComment} className="me-1" />
                    Chat
                  </Button>
                </>
              )}
              {app.Job.status === 'completed' && (
                <Button 
                  variant="warning" 
                  size="sm"
                  onClick={() => openReviewModal(app.jobId)}
                >
                  <FontAwesomeIcon icon={faStar} className="me-2" />
                  Leave Review
                </Button>
              )}
            </Card.Body>
          </Card>
        ))
      )}

      <LeaveReviewModal 
        show={showReviewModal}
        handleClose={handleCloseReviewModal}
        jobId={selectedJobId}
        revieweeName="Client"
      />
    </>
  );
};

export default MyActiveProjects;