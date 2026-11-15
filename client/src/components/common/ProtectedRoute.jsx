import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import PageLoader from './PageLoader';

/**
 * ProtectedRoute Component
 * Restricts access to authenticated users only.
 * Unauthenticated users / new visitors are automatically redirected to /login with state preservation.
 */
export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <PageLoader text="Authenticating VIBE..." fullScreen />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

/**
 * GuestRoute Component
 * Restricts access for unauthenticated users only (e.g., Login, Register).
 * If the user is already signed in, they are redirected to their destination or Home.
 */
export const GuestRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return <PageLoader text="Verifying session..." fullScreen />;
  }

  if (user) {
    const destination = location.state?.from?.pathname || (isAdmin ? '/admin' : '/');
    return <Navigate to={destination} replace />;
  }

  return children;
};

export default ProtectedRoute;
