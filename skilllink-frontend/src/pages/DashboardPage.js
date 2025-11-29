import React from 'react';
import useAuth from '../hooks/useAuth';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import ClientDashboard from '../components/dashboard/ClientDashboard';
import FreelancerDashboard from '../components/dashboard/FreelancerDashboard';

const DashboardPage = () => {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      {user.role === 'client' ? <ClientDashboard /> : <FreelancerDashboard />}
    </DashboardLayout>
  );
};

export default DashboardPage;