import React from 'react';
import { Container, Row, Col, Button, Card, Image } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faUserTie, faRocket, faShieldAlt, faLaptopCode } from '@fortawesome/free-solid-svg-icons';

const HomePage = () => {
  return (
    <>
      {/* === HERO SECTION === */}
      <div className="bg-light py-5 mb-5" style={{ borderRadius: '0 0 50px 50px', background: 'linear-gradient(180deg, #e3f2fd 0%, #ffffff 100%)' }}>
        <Container className="py-5">
          <Row className="align-items-center">
            <Col lg={6} className="mb-5 mb-lg-0 animate__animated animate__fadeInLeft">
              <h1 className="display-3 fw-bold mb-3 text-dark">
                Hire the Best <span className="text-primary">Freelancers</span> for Your Projects
              </h1>
              <p className="lead text-muted mb-4">
                SkillLink connects you with top-tier talent for web development, design, and more. Secure payments, real-time chat, and verified reviews.
              </p>
              <div className="d-flex gap-3">
                <Button as={Link} to="/jobs" variant="primary" size="lg" className="px-5 shadow">
                  Find Work
                </Button>
                <Button as={Link} to="/register" variant="outline-primary" size="lg" className="px-5">
                  Hire Talent
                </Button>
              </div>
            </Col>
            <Col lg={6} className="text-center animate__animated animate__fadeInRight">
              <Image 
                src="https://img.freepik.com/free-vector/freelancer-working-laptop-her-house_23-2148687173.jpg?w=826&t=st=1700000000~exp=1700000000~hmac=dummy" 
                fluid 
                className="rounded-4 shadow-lg"
                alt="Freelancing Illustration"
                // Using a placeholder image, you can replace with your own or a robust SVG
                style={{ transform: 'rotate(-2deg)' }}
              />
            </Col>
          </Row>
        </Container>
      </div>

      {/* === FEATURES SECTION === */}
      <Container className="py-5">
        <div className="text-center mb-5">
          <h6 className="text-primary fw-bold text-uppercase ls-2">Why SkillLink?</h6>
          <h2 className="fw-bold">Everything you need to get work done</h2>
        </div>
        
        <Row className="g-4">
          <Col md={4}>
            <Card className="h-100 border-0 shadow-sm p-3 text-center">
              <Card.Body>
                <div className="icon-box bg-primary bg-opacity-10 text-primary rounded-circle d-inline-flex p-4 mb-3">
                  <FontAwesomeIcon icon={faShieldAlt} size="2x" />
                </div>
                <Card.Title>Secure Payments</Card.Title>
                <Card.Text className="text-muted">
                  Money is held safely until you approve the work. We support Stripe and M-Pesa.
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="h-100 border-0 shadow-sm p-3 text-center">
              <Card.Body>
                <div className="icon-box bg-success bg-opacity-10 text-success rounded-circle d-inline-flex p-4 mb-3">
                  <FontAwesomeIcon icon={faRocket} size="2x" />
                </div>
                <Card.Title>Fast Hiring</Card.Title>
                <Card.Text className="text-muted">
                  Post a job and get applicants in minutes. Chat in real-time to close the deal.
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="h-100 border-0 shadow-sm p-3 text-center">
              <Card.Body>
                <div className="icon-box bg-warning bg-opacity-10 text-warning rounded-circle d-inline-flex p-4 mb-3">
                  <FontAwesomeIcon icon={faLaptopCode} size="2x" />
                </div>
                <Card.Title>Verified Talent</Card.Title>
                <Card.Text className="text-muted">
                  View portfolios, read reviews, and hire professionals with confidence.
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* === CTA SECTION === */}
      <Container className="py-5 mb-5">
        <Card className="bg-primary text-white text-center p-5 rounded-5 border-0 shadow-lg" style={{ background: 'linear-gradient(45deg, #0d47a1, #1976d2)' }}>
          <Card.Body>
            <h2 className="display-6 fw-bold mb-4">Ready to get started?</h2>
            <p className="lead mb-4 opacity-75">Join thousands of freelancers and clients today.</p>
            <Button as={Link} to="/register" variant="light" size="lg" className="px-5 rounded-pill text-primary fw-bold">
              Create an Account
            </Button>
          </Card.Body>
        </Card>
      </Container>
    </>
  );
};

export default HomePage;