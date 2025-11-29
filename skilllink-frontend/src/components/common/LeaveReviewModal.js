import React, { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import reviewService from '../../services/reviewService.js';
import AlertMessage from './AlertMessage.js';
import StarRating from './StarRating.js';

const LeaveReviewModal = ({ show, handleClose, jobId, revieweeName }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a rating from 1 to 5 stars.');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await reviewService.postReview(jobId, { rating, comment });
      setSuccess('Review submitted successfully!');
      setTimeout(() => {
        handleClose(true); // Pass true to indicate success
        // Reset form
        setSuccess('');
        setComment('');
        setRating(0);
      }, 2000);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to submit review.';
      if (message.includes('already reviewed')) {
        setError('You have already submitted a review for this job.');
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const internalHandleClose = () => {
    // Reset state on close
    setError('');
    setSuccess('');
    setLoading(false);
    setRating(0);
    setComment('');
    handleClose(false); // Pass false to indicate no success
  }

  return (
    <Modal show={show} onHide={internalHandleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Leave a Review {revieweeName ? `for ${revieweeName}` : ''}</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <AlertMessage variant="danger">{error}</AlertMessage>}
          {success && <AlertMessage variant="success">{success}</AlertMessage>}
          
          <Form.Group className="mb-3 text-center" controlId="rating">
            <Form.Label>Your Rating</Form.Label>
            <StarRating rating={rating} setRating={setRating} />
          </Form.Group>

          <Form.Group className="mb-3" controlId="comment">
            <Form.Label>Comment</Form.Label>
            <Form.Control
              as="textarea"
              rows={5}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with this user..."
              disabled={!!success}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={internalHandleClose} disabled={loading}>
            Close
          </Button>
          <Button variant="primary" type="submit" disabled={loading || !!success}>
            {loading ? 'Submitting...' : 'Submit Review'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default LeaveReviewModal;