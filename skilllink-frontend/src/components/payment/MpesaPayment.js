import React, { useState } from 'react';
import { Form, Button, Alert } from 'react-bootstrap';
import paymentService from '../../services/paymentService';
import LoadingSpinner from '../common/LoadingSpinner';

const MpesaPayment = ({ jobId }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await paymentService.initiateMpesaSTK(jobId, phoneNumber);
      setSuccess(res.data.message || 'STK Push sent. Please check your phone.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initiate M-Pesa payment.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <Form onSubmit={handleSubmit}>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      
      <p className="text-muted">
        Enter your M-Pesa phone number to receive a payment prompt.
      </p>

      <Form.Group className="mb-3" controlId="mpesaPhone">
        <Form.Label>Phone Number (e.g., 0712345678)</Form.Label>
        <Form.Control
          type="tel"
          placeholder="0712345678"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          required
        />
      </Form.Group>

      <Button variant="success" type="submit" className="w-100" disabled={loading}>
        {loading ? 'Sending...' : 'Pay with M-Pesa'}
      </Button>
    </Form>
  );
};

export default MpesaPayment;