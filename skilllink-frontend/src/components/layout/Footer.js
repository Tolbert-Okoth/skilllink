import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';

const Footer = () => {
  return (
    <footer className="bg-light text-dark mt-auto py-4 border-top">
      <Container>
        <Row>
          <Col md={6}>
            <h5>SkillLink</h5>
            <p className="text-muted">
              Connecting clients with skilled freelancers.
            </p>
          </Col>
          <Col md={3}>
            <h6>For Freelancers</h6>
            <ul className="list-unstyled">
              <li><a href="/jobs" className="text-decoration-none text-muted">Browse Jobs</a></li>
              <li><a href="/register" className="text-decoration-none text-muted">Sign Up</a></li>
            </ul>
          </Col>
          <Col md={3}>
            <h6>For Clients</h6>
            <ul className="list-unstyled">
              <li><a href="/register" className="text-decoration-none text-muted">Post a Job</a></li>
              <li><a href="/register" className="text-decoration-none text-muted">Find Talent</a></li>
            </ul>
          </Col>
        </Row>
        <Row className="mt-3">
          <Col className="text-center text-muted">
            <small>&copy; {new Date().getFullYear()} SkillLink. All Rights Reserved.</small>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;