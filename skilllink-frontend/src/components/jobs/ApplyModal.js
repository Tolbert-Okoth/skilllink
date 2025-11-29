import React, { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import applicationService from '../../services/applicationService.js';
import AlertMessage from '../common/AlertMessage.js';

const ApplyModal = ({ show, handleClose, job }) => {
  const [coverLetter, setCoverLetter] = useState('');
  const [bidAmount, setBidAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await applicationService.applyForJob(job.id, { coverLetter, bidAmount });
      setSuccess('Application submitted successfully!');
      setTimeout(() => {
        handleClose();
        // Reset form for next time
        setSuccess('');
        setCoverLetter('');
        setBidAmount('');
      }, 2000);
    } catch (err) {
      // 👈 === 1. THIS IS THE UPDATED ERROR HANDLING ===
      const message = err.response?.data?.message || 'Failed to submit application.';
      
      // Check for the specific database error
      if (message.includes('You have already applied') || message.includes('SequelizeUniqueConstraintError')) {
        setError('You have already applied for this job.');
      } else {
        setError(message);
      }
      // === END OF UPDATE ===
    } finally {
      setLoading(false);
    }
  };

  // 👈 === 2. UPDATE ONHIDE TO CLEAR ERRORS ===
  const internalHandleClose = () => {
    setError('');
    setSuccess('');
    setLoading(false);
    handleClose();
  }

  return (
    <Modal show={show} onHide={internalHandleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Apply for: {job.title}</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <AlertMessage variant="danger">{error}</AlertMessage>}
          {success && <AlertMessage variant="success">{success}</AlertMessage>}
          
          <Form.Group className="mb-3" controlId="bidAmount">
            <Form.Label>Your Bid ($)</Form.Label>
            <Form.Control
              type="number"
              value={bidAmount}
              onChange={(e) => setBidAmount(e.target.value)}
              placeholder="Enter your bid amount"
              required
              disabled={!!success} // Disable after success
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="coverLetter">
            <Form.Label>Cover Letter</Form.Label>
            <Form.Control
              as="textarea"
              rows={8}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Explain why you are the best fit for this job..."
              required
              disabled={!!success} // Disable after success
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={internalHandleClose} disabled={loading}>
            Close
          </Button>
          <Button variant="primary" type="submit" disabled={loading || !!success}>
            {loading ? 'Submitting...' : 'Submit Application'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default ApplyModal;