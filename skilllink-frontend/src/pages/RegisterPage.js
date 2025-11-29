import React from 'react';
import Register from '../components/auth/Register';
import { Link } from 'react-router-dom';

const RegisterPage = () => {
  return (
    <>
      <Register />
      <div className="text-center mt-3">
        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </>
  );
};

export default RegisterPage;