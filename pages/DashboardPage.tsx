
import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { Role } from '../types';
import Spinner from '../components/Spinner';
import { Navigate } from 'react-router-dom';

const DashboardPage: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
        <div className="flex justify-center items-center h-screen">
            <Spinner />
        </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case Role.ADMIN:
      return <Navigate to="/admin/dashboard" replace />;
    case Role.ORGANIZER:
      return <Navigate to="/organizer/dashboard" replace />;
    case Role.PARTICIPANT:
      return <Navigate to="/participant/dashboard" replace />;
    default:
      return <Navigate to="/" replace />;
  }
};

export default DashboardPage;
