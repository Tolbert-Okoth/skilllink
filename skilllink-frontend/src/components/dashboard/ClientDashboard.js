import React, { useState, useEffect } from 'react';
import { Routes, Route, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Card, Col, Row, Button, Badge, Alert } from 'react-bootstrap';
import jobService from '../../services/jobService.js';
import LoadingSpinner from '../common/LoadingSpinner.js';
import PostJobForm from '../jobs/PostJobForm.js';
import LeaveReviewModal from '../common/LeaveReviewModal.js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBriefcase, faUsers, faDollarSign, faCheck, faStar, faBell, faComment, faCreditCard } from '@fortawesome/free-solid-svg-icons';

const ClientOverview = ({ stats }) => (
  <>
    <h3>Client Overview</h3>
    <Row className="g-4">
      <Col md={4}>
        <Card className="text-center shadow-sm">
          <Card.Body>
            <FontAwesomeIcon icon={faBriefcase} size="3x" className="text-primary mb-3" />
            <Card.Title>{stats.activeJobs}</Card.Title>
            <Card.Text>Active Jobs</Card.Text>
          </Card.Body>
        </Card>
      </Col>
      <Col md={4}>
        <Card className="text-center shadow-sm">
          <Card.Body>
            <FontAwesomeIcon icon={faUsers} size="3x" className="text-primary mb-3" />
            <Card.Title>{stats.totalApplications}</Card.Title>
            <Card.Text>Total Applications</Card.Text>
          </Card.Body>
        </Card>
      </Col>
      <Col md={4}>
        <Card className="text-center shadow-sm">
          <Card.Body>
            <FontAwesomeIcon icon={faDollarSign} size="3x" className="text-primary mb-3" />
            <Card.Title>${stats.totalSpent}</Card.Title>
            <Card.Text>Total Spent (Mock)</Card.Text>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  </>
);

const MyJobsList = ({ jobs, onUpdateJobs, paymentSuccess }) => {
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [loadingJobId, setLoadingJobId] = useState(null);
  const navigate = useNavigate();

  const handleMarkComplete = async (jobId) => {
    setLoadingJobId(jobId);
    try {
      await jobService.completeJob(jobId);
      onUpdateJobs();
    } catch (err) {
      console.error("Failed to mark job as complete", err);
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
      onUpdateJobs();
    }
  };

  const handleGoToChat = () => {
    navigate('/messages');
  };

  const handleFundProject = (job) => {
    navigate('/pay', { state: { job } });
  };

  return (
    <>
      <h3>My Posted Jobs</h3>
      {paymentSuccess && (
        <Alert variant="success">
          Payment Successful! Your project is funded.
        </Alert>
      )}

      {jobs.length === 0 ? (
        <p>You have not posted any jobs yet.</p>
      ) : (
        jobs.map(job => (
          <Card key={job.id} className="mb-3 shadow-sm">
            <Card.Body>
              <Row>
                <Col md={7}>
                  <Card.Title as="h5">
                    <Link to={`/job/${job.id}`} className="text-decoration-none">{job.title}</Link>
                  </Card.Title>
                  
                  {job.status === 'in_progress' && job.isDelivered && (
                    <Badge bg="info" pill className="me-2">
                      <FontAwesomeIcon icon={faBell} className="me-1" />
                      Work Delivered
                    </Badge>
                  )}
                  {job.status === 'in_progress' && !job.isDelivered && (
                    <Badge bg="success" pill className="me-2">
                      In Progress
                    </Badge>
                  )}
                  
                  {/* === FIX: Changed bg="secondary" to bg="dark" for visibility === */}
                  {job.status === 'completed' && (
                    <Badge bg="dark" pill className="me-2">
                      Completed
                    </Badge>
                  )}
                  {/* === END FIX === */}

                  {job.status === 'open' && (
                    <Badge bg="primary" pill className="me-2">
                      Open for Applicants
                    </Badge>
                  )}

                  {job.status === 'in_progress' && (
                    <Badge bg="warning" text="dark" pill>
                      <FontAwesomeIcon icon={faCreditCard} className="me-1" />
                      Funding Required
                    </Badge>
                  )}

                </Col>
                <Col md={5} className="d-flex align-items-center justify-content-end">
                  
                  {job.status === 'open' && (
                     <Button 
                      as={Link} 
                      to={`/job/${job.id}/applicants`} 
                      variant="primary"
                    >
                      <FontAwesomeIcon icon={faUsers} className="me-2" />
                      View Applicants
                    </Button>
                  )}
                  {job.status === 'in_progress' && (
                    <>
                      <Button
                        variant="warning"
                        className="me-2"
                        onClick={() => handleFundProject(job)}
                      >
                        <FontAwesomeIcon icon={faCreditCard} className="me-2" />
                        Fund
                      </Button>
                      
                      <Button 
                        variant="success"
                        className="me-2"
                        onClick={() => handleMarkComplete(job.id)}
                        disabled={loadingJobId === job.id}
                      >
                        <FontAwesomeIcon icon={faCheck} className="me-2" />
                        {loadingJobId === job.id ? 'Completing...' : 'Mark Complete'}
                      </Button>
                      <Button
                        variant="info"
                        size="sm"
                        onClick={handleGoToChat}
                      >
                        <FontAwesomeIcon icon={faComment} className="me-1" />
                      </Button>
                    </>
                  )}
                  {job.status === 'completed' && (
                    <Button 
                      variant="warning"
                      onClick={() => openReviewModal(job.id)}
                    >
                      <FontAwesomeIcon icon={faStar} className="me-2" />
                      Leave Review
                    </Button>
                  )}
                </Col>
              </Row>
            </Card.Body>
          </Card>
        ))
      )}
      
      <LeaveReviewModal 
        show={showReviewModal}
        handleClose={handleCloseReviewModal}
        jobId={selectedJobId}
        revieweeName="Freelancer"
      />
    </>
  );
};

const ClientDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const location = useLocation();
  const paymentSuccess = location.state?.paymentSuccess;

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await jobService.getMyPostedJobs();
      setJobs(res.data);
    } catch (err) {
      setError('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <p className="text-danger">{error}</p>;

  const stats = {
    activeJobs: jobs.filter(j => j.status === 'open' || j.status === 'in_progress').length,
    totalApplications: jobs.reduce((acc, job) => acc + (job.applications ? job.applications.length : 0), 0),
    totalSpent: 0
  };

  return (
    <Routes>
      <Route index element={<ClientOverview stats={stats} />} />
      <Route path="post-job" element={<PostJobForm />} />
      <Route 
        path="my-jobs" 
        element={<MyJobsList jobs={jobs} onUpdateJobs={fetchJobs} paymentSuccess={paymentSuccess} />} 
      />
      <Route path="*" element={<Outlet />} />
    </Routes>
  );
};

export default ClientDashboard;