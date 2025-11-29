import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge, Tab, Nav, Alert } from 'react-bootstrap';
import adminService from '../services/adminService.js';
import LoadingSpinner from '../components/common/LoadingSpinner.js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUsers, faBriefcase, faDollarSign, faTrash } from '@fortawesome/free-solid-svg-icons';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch all data on load
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, jobsRes] = await Promise.all([
        adminService.getStats(),
        adminService.getAllUsers(),
        adminService.getAllJobs()
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setJobs(jobsRes.data);
    } catch (err) {
      setError('Failed to fetch admin data. Are you an admin?');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user? This cannot be undone.')) {
      try {
        await adminService.deleteUser(id);
        setSuccess('User deleted successfully');
        fetchData(); // Refresh data
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete user');
      }
    }
  };

  const handleDeleteJob = async (id) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await adminService.deleteJob(id);
        setSuccess('Job deleted successfully');
        fetchData(); // Refresh data
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete job');
      }
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Admin Dashboard</h2>
      </div>

      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess('')} dismissible>{success}</Alert>}

      <Tab.Container defaultActiveKey="overview">
        <Nav variant="pills" className="mb-4">
          <Nav.Item>
            <Nav.Link eventKey="overview">Overview</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="users">User Management</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="jobs">Job Management</Nav.Link>
          </Nav.Item>
        </Nav>

        <Tab.Content>
          {/* === OVERVIEW TAB === */}
          <Tab.Pane eventKey="overview">
            <Row className="g-4">
              <Col md={4}>
                <Card className="text-center shadow-sm h-100">
                  <Card.Body>
                    <FontAwesomeIcon icon={faUsers} size="3x" className="text-primary mb-3" />
                    <Card.Title>{stats?.users.total}</Card.Title>
                    <Card.Text className="text-muted">Total Users</Card.Text>
                    <div className="d-flex justify-content-center gap-3 mt-3">
                      <Badge bg="info">{stats?.users.freelancers} Freelancers</Badge>
                      <Badge bg="warning" text="dark">{stats?.users.clients} Clients</Badge>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4}>
                <Card className="text-center shadow-sm h-100">
                  <Card.Body>
                    <FontAwesomeIcon icon={faBriefcase} size="3x" className="text-success mb-3" />
                    <Card.Title>{stats?.jobs.total}</Card.Title>
                    <Card.Text className="text-muted">Total Jobs</Card.Text>
                    <div className="d-flex justify-content-center gap-3 mt-3">
                      <Badge bg="success">{stats?.jobs.active} Active</Badge>
                      {/* Changed secondary to dark here as well for consistency */}
                      <Badge bg="dark">{stats?.jobs.completed} Completed</Badge>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4}>
                <Card className="text-center shadow-sm h-100">
                  <Card.Body>
                    <FontAwesomeIcon icon={faDollarSign} size="3x" className="text-warning mb-3" />
                    <Card.Title>${stats?.revenue}</Card.Title>
                    <Card.Text className="text-muted">Total Platform Revenue</Card.Text>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Tab.Pane>

          {/* === USERS TAB === */}
          <Tab.Pane eventKey="users">
            <Card className="shadow-sm">
              <Card.Body>
                <Table hover responsive>
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.id}>
                        <td>{user.email}</td>
                        <td>
                          <Badge bg={user.role === 'admin' ? 'danger' : user.role === 'client' ? 'warning' : 'info'}>
                            {user.role}
                          </Badge>
                        </td>
                        <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                        <td>
                          {user.role !== 'admin' && (
                            <Button 
                              variant="outline-danger" 
                              size="sm"
                              onClick={() => handleDeleteUser(user.id)}
                            >
                              <FontAwesomeIcon icon={faTrash} />
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Tab.Pane>

          {/* === JOBS TAB === */}
          <Tab.Pane eventKey="jobs">
            <Card className="shadow-sm">
              <Card.Body>
                <Table hover responsive>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Client</th>
                      <th>Budget</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map(job => (
                      <tr key={job.id}>
                        <td>{job.title}</td>
                        <td>{job.client?.email}</td>
                        <td>${job.budget}</td>
                        <td>
                          {/* === FIX: Changed 'secondary' to 'dark' for visibility === */}
                          <Badge bg={job.status === 'completed' ? 'dark' : 'success'}>
                            {job.status}
                          </Badge>
                          {/* === END FIX === */}
                        </td>
                        <td>
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            onClick={() => handleDeleteJob(job.id)}
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Tab.Pane>
        </Tab.Content>
      </Tab.Container>
    </Container>
  );
};

export default AdminDashboardPage;