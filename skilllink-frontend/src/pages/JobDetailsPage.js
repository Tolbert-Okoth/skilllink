import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Row, Col, Card, Button, Badge } from 'react-bootstrap';
import jobService from '../services/jobService';
import useAuth from '../hooks/useAuth';
import LoadingSpinner from '../components/common/LoadingSpinner';
import AlertMessage from '../components/common/AlertMessage';
import ApplyModal from '../components/jobs/ApplyModal';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMapMarkerAlt, faDollarSign, faUser } from '@fortawesome/free-solid-svg-icons';

const JobDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showApplyModal, setShowApplyModal] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const { data } = await jobService.getJobById(id);
        setJob(data);
      } catch (err) {
        setError('Failed to fetch job details.');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (error) return <AlertMessage variant="danger">{error}</AlertMessage>;
  if (!job) return <AlertMessage variant="warning">Job not found.</AlertMessage>;

  return (
    <>
      <Row>
        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header as="h3">{job.title}</Card.Header>
            <Card.Body>
              <Card.Text style={{ whiteSpace: 'pre-wrap' }}>
                {job.description}
              </Card.Text>
              <hr />
              <h5 className="text-primary">Skills Required (Mock)</h5>
              <Badge bg="secondary" className="me-1 p-2">React</Badge>
              <Badge bg="secondary" className="me-1 p-2">Node.js</Badge>
              <Badge bg="secondary" className="me-1 p-2">PostgreSQL</Badge>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Body>
              {user?.role === 'freelancer' && (
                <div className="d-grid mb-3">
                  <Button variant="primary" size="lg" onClick={() => setShowApplyModal(true)}>
                    Apply Now
                  </Button>
                </div>
              )}
              {user?.role === 'client' && (
                <div className="d-grid mb-3">
                  <Button variant="outline-primary" as={Link} to={`/dashboard/my-jobs`}>
                    Manage Job
                  </Button>
                </div>
              )}
              
              <h5 className="mb-3">Job Details</h5>
              <p>
                <FontAwesomeIcon icon={faDollarSign} className="text-primary me-2" />
                <strong>Budget:</strong> ${job.budget || 'N/A'}
              </p>
              <p>
                <FontAwesomeIcon icon={faMapMarkerAlt} className="text-primary me-2" />
                <strong>Location:</strong> {job.location || 'Remote'}
              </p>
              <hr />
              <h5 className="mb-3">About the Client</h5>
              <p>
                <FontAwesomeIcon icon={faUser} className="text-primary me-2" />
                {job.client.Profile.firstName} {job.client.Profile.lastName}
              </p>
              <p className="text-muted">Member since {new Date(job.client.createdAt).toLocaleDateString()}</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {user?.role === 'freelancer' && (
        <ApplyModal 
          show={showApplyModal} 
          handleClose={() => setShowApplyModal(false)}
          job={job}
        />
      )}
    </>
  );
};

export default JobDetailsPage;