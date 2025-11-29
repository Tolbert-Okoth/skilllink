import React, { createContext, useState, useEffect } from 'react';
import authService from '../services/authService.js';
import api from '../services/api.js';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetches user data and updates the context
  const fetchUser = async () => {
    try {
      const response = await authService.getMe();
      setUser(response.data);
      return response.data;
    } catch (error) {
      // If token is invalid, log out
      localStorage.removeItem('skillLinkToken');
      delete api.defaults.headers.common['Authorization'];
      setUser(null);
    }
  };

  useEffect(() => {
    // Check for token in localStorage on initial load
    const token = localStorage.getItem('skillLinkToken');
    if (token) {
      // Set auth header
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Fetch user data
      fetchUser().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const response = await authService.login(email, password);
    const { token } = response.data;
    localStorage.setItem('skillLinkToken', token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    // Fetch user data
    const userResponse = await authService.getMe();
    setUser(userResponse.data);
    return userResponse;
  };

  const register = async (email, password, role, firstName, lastName) => {
    const response = await authService.register(email, password, role, firstName, lastName);
    const { token } = response.data;
    localStorage.setItem('skillLinkToken', token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    // Fetch user data
    const userResponse = await authService.getMe();
    setUser(userResponse.data);
    return userResponse;
  };

  const logout = () => {
    localStorage.removeItem('skillLinkToken');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, register, logout, loading, fetchUser }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;