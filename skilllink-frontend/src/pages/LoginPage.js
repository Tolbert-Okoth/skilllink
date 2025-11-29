import React from 'react';
import Login from '../components/auth/Login';
import { Link } from 'react-router-dom';

const LoginPage = () => {
  return (
    <>
      <Login />
      <div className="text-center mt-3">
        <p>
          Don't have an account? <Link to="/register">Sign Up</Link>
        </p>
      </div>
    </>
  );
};

export default LoginPage;