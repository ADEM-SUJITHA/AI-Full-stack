// src/context/AuthContext.jsx
import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  // Initialize from sessionStorage on mount
  useEffect(() => {
    const token = sessionStorage.getItem('lms_token');
    const role = sessionStorage.getItem('lms_role') || 'user';
    if (token) {
      setUser({ token, role });
    }
  }, []);

  const login = (userData) => {
    const { token, role = 'user' } = userData;
    sessionStorage.setItem('lms_token', token);
    sessionStorage.setItem('lms_role', role);
    setUser({ token, role });
  };

  const logout = () => {
    sessionStorage.removeItem('lms_token');
    sessionStorage.removeItem('lms_role');
    setUser(null);
    // Optional: dispatch a global event so the rest of the app can react
    window.dispatchEvent(new Event('lms-session-expired'));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, setLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
