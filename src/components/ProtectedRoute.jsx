// src/components/ProtectedRoute.jsx
import React, { useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';

/**
 * Wrapper that ensures the wrapped component is only rendered when a user is
 * authenticated (i.e., a JWT token exists in sessionStorage). If the token is
 * missing or a session‑expired event is received, it navigates to the login view.
 *
 * Props:
 *   children   – The protected component to render.
 *   onNavigate – Function from App.jsx that changes the active view.
 */
const ProtectedRoute = ({ children, onNavigate }) => {
  const { user } = useContext(AuthContext);

  // Listen for global session‑expiration events triggered by the Axios interceptor.
  useEffect(() => {
    const handleExpired = () => {
      onNavigate('login');
    };
    window.addEventListener('lms-session-expired', handleExpired);
    return () => window.removeEventListener('lms-session-expired', handleExpired);
  }, [onNavigate]);

  // If there is no authenticated user, redirect to login.
  if (!user) {
    onNavigate('login');
    return null;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
