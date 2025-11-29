import React, { useState } from 'react';
import { Form, Button, Card, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import jobService from '../../services/jobService';
import AlertMessage from '../common/AlertMessage';

const PostJobForm = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    budget: '',
    location: 'Remote',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const { title, description, category, budget, location } = formData;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await jobService.postJob(formData);
      setSuccess('Job posted successfully! Redirecting...');
      setTimeout(() => navigate('/dashboard/my-jobs'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post job.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-sm">
      <Card.Header as="h4">Post a New Job</Card.Header>
      <Card.Body>
        {error && <AlertMessage variant="danger">{error}</AlertMessage>}
        {success && <AlertMessage variant="success">{success}</AlertMessage>}
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="title">
            <Form.Label>Job Title</Form.Label>
            <Form.Control
              type="text"
              name="title"
              value={title}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="description">
            <Form.Label>Job Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={5}
              name="description"
              value={description}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="category">
                <Form.Label>Category</Form.Label>
                <Form.Control
                  type="text"
                  name="category"
                  placeholder="e.g., Web Development"
                  value={category}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="budget">
                <Form.Label>Budget ($)</Form.Label>
                <Form.Control
                  type="number"
                  name="budget"
                  value={budget}
                  onChange={handleChange}
                  placeholder="e.g., 500"
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3" controlId="location">
            <Form.Label>Location</Form.Label>
            <Form.Control
              type="text"
              name="location"
              value={location}
              onChange={handleChange}
            />
          </Form.Group>

          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? 'Posting...' : 'Post Job'}
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default PostJobForm;