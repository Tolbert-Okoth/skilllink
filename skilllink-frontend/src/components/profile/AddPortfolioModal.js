import React, { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import profileService from '../../services/profileService.js';
import AlertMessage from '../common/AlertMessage.js';

const AddPortfolioModal = ({ show, handleClose, onSuccess }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectLink, setProjectLink] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) {
      setError('Please upload an image of your work.');
      return;
    }
    
    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('projectLink', projectLink);
    formData.append('image', image);

    try {
      await profileService.addPortfolioItem(formData);
      onSuccess(); // Refresh profile
      handleClose();
      // Reset form
      setTitle('');
      setDescription('');
      setProjectLink('');
      setImage(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Add Portfolio Item</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <AlertMessage variant="danger">{error}</AlertMessage>}
          
          <Form.Group className="mb-3">
            <Form.Label>Project Title</Form.Label>
            <Form.Control 
              type="text" 
              required 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control 
              as="textarea" 
              rows={3} 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Project Link (Optional)</Form.Label>
            <Form.Control 
              type="url" 
              placeholder="https://..." 
              value={projectLink} 
              onChange={(e) => setProjectLink(e.target.value)} 
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Project Image</Form.Label>
            <Form.Control 
              type="file" 
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])} 
              required
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? 'Uploading...' : 'Add Item'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default AddPortfolioModal;