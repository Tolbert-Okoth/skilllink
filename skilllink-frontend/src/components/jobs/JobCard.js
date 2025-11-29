import React from 'react';
import { Card, Badge, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMapMarkerAlt, faDollarSign, faTag } from '@fortawesome/free-solid-svg-icons';

const JobCard = ({ job }) => {
  return (
    <Card className="mb-4 shadow-sm animate__animated animate__fadeInUp">
      <Card.Body>
        <Card.Title as="h5">
          <Link to={`/job/${job.id}`} className="text-decoration-none text-primary">
            {job.title}
          </Link>
        </Card.Title>
        <div className="mb-2 text-muted">
          <span className="me-3">
            <FontAwesomeIcon icon={faDollarSign} /> {job.budget ? `$${job.budget}` : 'Not specified'}
          </span>
          <span className="me-3">
            <FontAwesomeIcon icon={faMapMarkerAlt} /> {job.location || 'Remote'}
          </span>
          {job.category && (
            <span>
              <FontAwesomeIcon icon={faTag} /> {job.category}
            </span>
          )}
        </div>
        <Card.Text>
          {job.description.substring(0, 150)}...
        </Card.Text>
        <div className="mb-3">
          {/* Mock skills for display */}
          <Badge bg="secondary" className="me-1">React</Badge>
          <Badge bg="secondary" className="me-1">Node.js</Badge>
        </div>
        <Button as={Link} to={`/job/${job.id}`} variant="primary">View Details</Button>
      </Card.Body>
    </Card>
  );
};

export default JobCard;