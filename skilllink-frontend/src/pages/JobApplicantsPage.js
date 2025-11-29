import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Row, Col, Card } from 'react-bootstrap';
import applicationService from '../services/applicationService.js';
import jobService from '../services/jobService.js';
import LoadingSpinner from '../components/common/LoadingSpinner.js';
import AlertMessage from '../components/common/AlertMessage.js';
import ApplicantCard from '../components/dashboard/ApplicantCard.js';

const JobApplicantsPage = () => {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch job details
        const jobRes = await jobService.getJobById(jobId);
        setJob(jobRes.data);

        // Fetch applications for this job
        const appRes = await applicationService.getJobApplications(jobId);
        setApplications(appRes.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [jobId]);

  // Handler to update the UI when an app is accepted/rejected
  const handleUpdateStatus = (appId, newStatus) => {
    setApplications(prevApps =>
      prevApps.map(app =>
        app.id === appId ? { ...app, status: newStatus } : app
      )
    );
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <AlertMessage variant="danger">{error}</AlertMessage>;

  return (
    <Container>
      <Row>
        <Col>
          <Link to="/dashboard/my-jobs" className="btn btn-outline-primary mb-3">
            &larr; Back to My Jobs
          </Link>
          <Card className="mb-4 shadow-sm">
            <Card.Body>
              <Card.Title as="h2">{job?.title}</Card.Title>
              <Card.Text>{job?.description.substring(0, 150)}...</Card.Text>
            </Card.Body>
          </Card>

          <h3 className="mb-3">
            Applicants ({applications.length})
          </h3>

          {applications.length > 0 ? (
            applications.map(app => (
              <ApplicantCard 
                key={app.id} 
                application={app} 
                onStatusChange={handleUpdateStatus} 
              />
            ))
          ) : (
            <AlertMessage variant="info">No one has applied to this job yet.</AlertMessage>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default JobApplicantsPage;