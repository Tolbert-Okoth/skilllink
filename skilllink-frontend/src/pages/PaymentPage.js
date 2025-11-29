import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import paymentService from '../services/paymentService.js';
import CheckoutForm from '../components/payment/CheckoutForm.js';
import MpesaPayment from '../components/payment/MpesaPayment.js'; // 👈 1. IMPORT MPESA FORM
import LoadingSpinner from '../components/common/LoadingSpinner.js';
import { Container, Row, Col, Card, Nav } from 'react-bootstrap'; // 👈 2. IMPORT NAV

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);

const PaymentPage = () => {
  const [clientSecret, setClientSecret] = useState('');
  const [job, setJob] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card'); // 'card' or 'mpesa'
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!location.state?.job) {
      navigate('/dashboard');
      return;
    }
    const currentJob = location.state.job;
    setJob(currentJob);

    // Only create a Stripe intent if the user is on the card tab
    if (paymentMethod === 'card') {
      paymentService.createPaymentIntent(currentJob.id)
        .then(res => {
          setClientSecret(res.data.clientSecret);
        })
        .catch(err => {
          console.error("Failed to create payment intent", err);
        });
    }
  }, [location.state, navigate, paymentMethod]); // Re-run if paymentMethod changes

  const options = {
    clientSecret,
    appearance: { theme: 'stripe' },
  };

  const handleSuccessfulPayment = () => {
    setTimeout(() => {
      navigate('/dashboard', { state: { paymentSuccess: true } });
    }, 3000);
  };

  if (!job) {
    return <LoadingSpinner />;
  }

  return (
    <Container>
      <Row className="justify-content-center">
        <Col md={8} lg={6}>
          <Card className="shadow-sm">
            <Card.Header>
              <h3 className="text-center mb-0">Pay for: {job.title}</h3>
            </Card.Header>
            <Card.Body className="p-4">
              <p className="text-center text-muted mb-3">
                You are paying <strong className="text-primary">${job.budget}</strong> to fund this project.
              </p>
              
              {/* 👈 === 3. ADD TABS === */}
              <Nav 
                variant="pills" 
                justify 
                className="mb-4"
                activeKey={paymentMethod}
                onSelect={(k) => setPaymentMethod(k)}
              >
                <Nav.Item>
                  <Nav.Link eventKey="card">Credit/Debit Card</Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="mpesa">M-Pesa</Nav.Link>
                </Nav.Item>
              </Nav>
              {/* === END OF TABS === */}

              {/* 👈 === 4. CONDITIONAL RENDER === */}
              {paymentMethod === 'card' && (
                clientSecret ? (
                  <Elements options={options} stripe={stripePromise}>
                    <CheckoutForm onSuccessfulPayment={handleSuccessfulPayment} />
                  </Elements>
                ) : (
                  <LoadingSpinner />
                )
              )}

              {paymentMethod === 'mpesa' && (
                <MpesaPayment jobId={job.id} />
              )}
              {/* === END OF CONDITIONAL RENDER === */}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default PaymentPage;