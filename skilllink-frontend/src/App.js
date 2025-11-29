import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AppNavbar from './components/layout/AppNavbar.js';
import Footer from './components/layout/Footer.js';
import HomePage from './pages/HomePage.js';
import LoginPage from './pages/LoginPage.js';
import RegisterPage from './pages/RegisterPage.js';
import BrowseJobsPage from './pages/BrowseJobsPage.js';
import JobDetailsPage from './pages/JobDetailsPage.js';
import DashboardPage from './pages/DashboardPage.js';
import ProfilePage from './pages/ProfilePage.js';
import NotFoundPage from './pages/NotFoundPage.js';
import ForgotPasswordPage from './pages/ForgotPasswordPage.js';
import ResetPasswordPage from './pages/ResetPasswordPage.js';
import JobApplicantsPage from './pages/JobApplicantsPage.js';
import ChatPage from './pages/ChatPage.js';
import PaymentPage from './pages/PaymentPage.js';
import NotificationsPage from './pages/NotificationsPage.js';
import PrivateRoute from './components/auth/PrivateRoute.js';
import AdminDashboardPage from './pages/AdminDashboardPage.js';
import { Container } from 'react-bootstrap';

function App() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppNavbar />
      <main style={{ flex: 1, paddingTop: '2rem', paddingBottom: '2rem' }}>
        {/* Container is removed for ChatPage to be full-width */}
        <Routes>
          <Route path="/" element={<Container><HomePage /></Container>} />
          <Route path="/login" element={<Container><LoginPage /></Container>} />
          <Route path="/register" element={<Container><RegisterPage /></Container>} />
          <Route path="/jobs" element={<Container><BrowseJobsPage /></Container>} />
          <Route path="/job/:id" element={<Container><JobDetailsPage /></Container>} />
          
          <Route path="/forgot-password" element={<Container><ForgotPasswordPage /></Container>} />
          <Route path="/reset-password/:token" element={<Container><ResetPasswordPage /></Container>} />

          {/* Private Routes */}
          <Route path="/dashboard/*" element={
            <PrivateRoute><Container><DashboardPage /></Container></PrivateRoute>
          } />
          <Route path="/profile/:userId" element={
            <PrivateRoute><Container><ProfilePage /></Container></PrivateRoute>
          } />
          <Route path="/profile/edit" element={
            <PrivateRoute><Container><ProfilePage editMode={true} /></Container></PrivateRoute>
          } />
          <Route path="/job/:jobId/applicants" element={
            <PrivateRoute><Container><JobApplicantsPage /></Container></PrivateRoute>
          } />
          <Route path="/pay" element={
            <PrivateRoute><Container><PaymentPage /></Container></PrivateRoute>
          } />
          
          {/* 👈 2. ADD NOTIFICATIONS ROUTE */}
          <Route path="/notifications" element={
            <PrivateRoute><Container><NotificationsPage /></Container></PrivateRoute>
          } />
          {/* === END OF ROUTE === */}

          <Route path="/messages" element={
            <PrivateRoute><ChatPage /></PrivateRoute>
          } />

          {/* 👈 2. ADD ADMIN ROUTE */}
          <Route path="/admin" element={
            <PrivateRoute><AdminDashboardPage /></PrivateRoute>
          } />

          <Route path="*" element={<Container><NotFoundPage /></Container>} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;