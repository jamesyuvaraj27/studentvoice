import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface RoleGuardProps {
  allowedRole: 'ADMIN' | 'HOD';
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRole }) => {
  const { user } = useAuthStore();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== allowedRole) {
    // Redirect to correct dashboard based on actual role
    const redirectUrl = user.role === 'ADMIN' ? '/admin/dashboard' : '/hod/dashboard';
    return <Navigate to={redirectUrl} replace />;
  }

  return <Outlet />;
};

export default RoleGuard;
