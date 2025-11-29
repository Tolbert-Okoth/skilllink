import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Button } from 'react-bootstrap';

const NotFoundPage = () => {
  return (
    <Container className="text-center py-5">
      <h1 className="display-1 text-primary">404</h1>
      <h2 className="mb-3">Page Not Found</h2>
      <p className="lead text-muted mb-4">
        Sorry, the page you are looking for does not exist.
      </p>
      <Button as={Link} to="/" variant="primary" size="lg">
        Go to Homepage
      </Button>
    </Container>
  );
};

export default NotFoundPage;