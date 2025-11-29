import React from 'react';
import { Row, Col, Nav } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTachometerAlt, faBriefcase, faFileAlt, faEdit, faChartBar } from '@fortawesome/free-solid-svg-icons';

const DashboardLayout = ({ children }) => {
  const { user } = useAuth();

  const clientLinks = (
    <>
      <Nav.Item>
        <Nav.Link as={NavLink} to="/dashboard" end>
          <FontAwesomeIcon icon={faTachometerAlt} className="me-2" />
          Overview
        </Nav.Link>
      </Nav.Item>
      <Nav.Item>
        <Nav.Link as={NavLink} to="/dashboard/post-job">
          <FontAwesomeIcon icon={faEdit} className="me-2" />
          Post a Job
        </Nav.Link>
      </Nav.Item>
      <Nav.Item>
        <Nav.Link as={NavLink} to="/dashboard/my-jobs">
          <FontAwesomeIcon icon={faBriefcase} className="me-2" />
          My Jobs
        </Nav.Link>
      </Nav.Item>
    </>
  );

  const freelancerLinks = (
    <>
      <Nav.Item>
        <Nav.Link as={NavLink} to="/dashboard" end>
          <FontAwesomeIcon icon={faTachometerAlt} className="me-2" />
          Overview
        </Nav.Link>
      </Nav.Item>
      <Nav.Item>
        <Nav.Link as={NavLink} to="/dashboard/my-applications">
          <FontAwesomeIcon icon={faFileAlt} className="me-2" />
          My Applications
        </Nav.Link>
      </Nav.Item>
      <Nav.Item>
        <Nav.Link as={NavLink} to="/dashboard/my-projects">
          <FontAwesomeIcon icon={faBriefcase} className="me-2" />
          Active Projects
        </Nav.Link>
      </Nav.Item>
      <Nav.Item>
        <Nav.Link as={NavLink} to="/dashboard/earnings">
          <FontAwesomeIcon icon={faChartBar} className="me-2" />
          Earnings
        </Nav.Link>
      </Nav.Item>
    </>
  );

  return (
    <Row>
      <Col md={3}>
        <Nav className="flex-column dashboard-sidebar p-3">
          {user?.role === 'client' ? clientLinks : freelancerLinks}
        </Nav>
      </Col>
      <Col md={9}>
        <div className="p-3 bg-white rounded shadow-sm">
          {children}
        </div>
      </Col>
    </Row>
  );
};

export default DashboardLayout;