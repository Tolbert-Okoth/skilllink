import React, { useState } from 'react';

import { Form, Button, Card, Row, Col, Nav, InputGroup } from 'react-bootstrap';

import { useNavigate } from 'react-router-dom';

import useAuth from '../../hooks/useAuth';

import AlertMessage from '../common/AlertMessage';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';



const Register = () => {

  const [formData, setFormData] = useState({

    firstName: '',

    lastName: '',

    email: '',

    password: '',

    passwordConfirm: '',

  });

  const [role, setRole] = useState('freelancer');

  const [showPassword, setShowPassword] = useState(false);

  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  const [error, setError] = useState('');

  const [loading, setLoading] = useState(false);

  const { register } = useAuth();

  const navigate = useNavigate();



  const { firstName, lastName, email, password, passwordConfirm } = formData;



  const handleChange = (e) => {

    setFormData({ ...formData, [e.target.name]: e.target.value });

  };



  const handleSubmit = async (e) => {

    e.preventDefault();

    setError('');



    if (password !== passwordConfirm) {

      setError('Passwords do not match');

      return;

    }



    setLoading(true);

    try {

      await register(email, password, role, firstName, lastName);

      navigate('/dashboard');

    } catch (err) {

      setError(err.response?.data?.message || 'Registration failed.');

    }

    setLoading(false);

  };



  return (

    <Row className="justify-content-center">

      <Col md={8} lg={7}>

        <Card className="shadow-sm">

          <Card.Header as="h4" className="text-center">Create Your Account</Card.Header>

          <Card.Body>

            {error && <AlertMessage variant="danger">{error}</AlertMessage>}

            

            <Nav 

              variant="pills" 

              justify 

              className="mb-4" 

              activeKey={role}

              onSelect={(k) => setRole(k)}

            >

              <Nav.Item>

                <Nav.Link eventKey="freelancer">I'm a Freelancer</Nav.Link>

              </Nav.Item>

              <Nav.Item>

                <Nav.Link eventKey="client">I'm a Client</Nav.Link>

              </Nav.Item>

            </Nav>



            <Form onSubmit={handleSubmit}>

              {/* ... (First Name and Last Name rows remain the same) ... */}

              <Row>

                <Col md={6}>

                  <Form.Group className="mb-3" controlId="firstName">

                    <Form.Label>First Name</Form.Label>

                    <Form.Control

                      type="text"

                      name="firstName"

                      value={firstName}

                      onChange={handleChange}

                      required

                    />

                  </Form.Group>

                </Col>

                <Col md={6}>

                  <Form.Group className="mb-3" controlId="lastName">

                    <Form.Label>Last Name</Form.Label>

                    <Form.Control

                      type="text"

                      name="lastName"

                      value={lastName}

                      onChange={handleChange}

                      required

                    />

                  </Form.Group>

                </Col>

              </Row>



              <Form.Group className="mb-3" controlId="email">

                <Form.Label>Email address</Form.Label>

                <Form.Control

                  type="email"

                  name="email"

                  value={email}

                  onChange={handleChange}

                  required

                />

              </Form.Group>



              <Row>

                <Col md={6}>

                  <Form.Group className="mb-3" controlId="password">

                    <Form.Label>Password</Form.Label>

                    <InputGroup>

                      <Form.Control

                        type={showPassword ? 'text' : 'password'}

                        name="password"

                        value={password}

                        onChange={handleChange}

                        required

                        minLength={6}

                      />

                      <Button variant="outline-secondary" onClick={() => setShowPassword(!showPassword)}>

                        <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />

                      </Button>

                    </InputGroup>

                  </Form.Group>

                </Col>

                <Col md={6}>

                  <Form.Group className="mb-3" controlId="passwordConfirm">

                    <Form.Label>Confirm Password</Form.Label>

                    <InputGroup>

                      <Form.Control

                        type={showPasswordConfirm ? 'text' : 'password'}

                        name="passwordConfirm"

                        value={passwordConfirm}

                        onChange={handleChange}

                        required

                      />

                      <Button variant="outline-secondary" onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}>

                        <FontAwesomeIcon icon={showPasswordConfirm ? faEyeSlash : faEye} />

                      </Button>

                    </InputGroup>

                  </Form.Group>

                </Col>

              </Row>



              <div className="d-grid mt-2">

                <Button variant="primary" type="submit" disabled={loading}>

                  {loading ? 'Creating Account...' : 'Sign Up'}

                </Button>

              </div>

            </Form>

          </Card.Body>

        </Card>

      </Col>

    </Row>

  );

};



export default Register;