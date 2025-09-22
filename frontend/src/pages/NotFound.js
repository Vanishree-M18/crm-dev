import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={6} lg={4}>
          <Card className="border-0 shadow text-center">
            <Card.Body className="py-5">
              <div className="text-primary mb-4">
                <i className="bi bi-exclamation-triangle" style={{ fontSize: '4rem' }}></i>
              </div>
              
              <h1 className="display-1 fw-bold text-primary">404</h1>
              <h4 className="mb-3">Page Not Found</h4>
              <p className="text-muted mb-4">
                The page you're looking for doesn't exist or has been moved.
              </p>
              
              <div className="d-grid gap-2">
                <Button as={Link} to="/dashboard" variant="primary" size="lg">
                  <i className="bi bi-house me-2"></i>
                  Go to Dashboard
                </Button>
                <Button as={Link} to="/customers" variant="outline-primary">
                  <i className="bi bi-people me-2"></i>
                  View Customers
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default NotFound;
