// src/App.jsx
import React, { useEffect, useState, useContext } from 'react';
import API from './api';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import DevPlaybook from './components/DevPlaybook';
import NotificationContainer from './components/NotificationContainer';
import GlobalLoader from './components/GlobalLoader';
import VerifyPendingBanner from './components/VerifyPendingBanner';
import ChangePasswordModal from './components/ChangePasswordModal';
import Chatbot from './components/Chatbot';
import ProtectedRoute from './components/ProtectedRoute';
// Views
import HomeView from './views/HomeView';
import CoursesView from './views/CoursesView';
import DashboardView from './views/DashboardView';
import PlayerView from './views/PlayerView';
import CertificatesView from './views/CertificatesView';
import EventsView from './views/EventsView';
import LoginView from './views/LoginView';
import SignupView from './views/SignupView';
import ForceChangePasswordView from './views/ForceChangePasswordView';
import AdminUsersView from './views/AdminUsersView';

import { AuthProvider, AuthContext } from './context/AuthContext';
import './App.css';

function AppInner() {
  const { user, login, logout, loading, setLoading } = useContext(AuthContext);
  const [activeView, setActiveView] = useState(() => {
    return sessionStorage.getItem('lms_token') ? 'student-dashboard' : 'login';
  });
  const [initializing, setInitializing] = useState(true);
  const [notifications, setNotifications] = useState([]);

  // Active course selection trackers
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedEnrollment, setSelectedEnrollment] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState(null);

  // Modals state
  const [changePasswordModalOpen, setChangePasswordModalOpen] = useState(false);

  // Theme state & auto/system switcher
  const [theme, setTheme] = useState(() => localStorage.getItem('lms_theme') || 'system');

  // Apply theme
  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = () => {
      let activeTheme = theme;
      if (theme === 'system') {
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        activeTheme = systemPrefersDark ? 'dark' : 'light';
      }
      root.setAttribute('data-theme', activeTheme);
    };
    applyTheme();
    localStorage.setItem('lms_theme', theme);
    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => applyTheme();
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, [theme]);

  // Notification helper
  const showNotification = (message, type = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  const handleLogout = () => {
    API.clearToken();
    logout();
    setSelectedCourse(null);
    setSelectedEnrollment(null);
    setActiveView('login');
    showNotification('Logged out successfully', 'success');
  };

  // Session validation on load/refresh
  useEffect(() => {
    const checkSession = async () => {
      const token = sessionStorage.getItem('lms_token');
      const role = sessionStorage.getItem('lms_role') || 'user';
      if (token) {
        try {
          await API.getMyEnrollments();
          login({ token, role });
          setActiveView('home');
        } catch (e) {
          API.clearToken();
          logout();
          setActiveView('login');
        }
      } else {
        logout();
        setActiveView('login');
      }
      setInitializing(false);
    };
    checkSession();
    const handleSessionExpired = () => {
      logout();
      setActiveView('login');
      showNotification('Session expired. Please sign in again.', 'warning');
    };
    window.addEventListener('lms-session-expired', handleSessionExpired);
    return () => window.removeEventListener('lms-session-expired', handleSessionExpired);
  }, []);

  if (initializing) {
    return <GlobalLoader visible={true} />;
  }

  // View Guard
  const currentView = user ? activeView : (activeView === 'signup' ? 'signup' : 'login');

  return (
    <div id="app-root" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar
        activeView={currentView}
        user={user}
        onNavigate={setActiveView}
        onLogout={handleLogout}
        theme={theme}
        onThemeChange={setTheme}
      />
      <VerifyPendingBanner visible={user && !user.isVerified} />
      <main id="app-main" className="app-main" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        {currentView === 'home' && (
          <HomeView onNavigate={setActiveView} setCategoryFilter={setCategoryFilter} />
        )}
        {currentView === 'courses' && (
          <ProtectedRoute onNavigate={setActiveView}>
            <CoursesView
              user={user}
              onNavigate={setActiveView}
              setSelectedCourse={setSelectedCourse}
              setSelectedEnrollment={setSelectedEnrollment}
              categoryFilter={categoryFilter}
              setCategoryFilter={setCategoryFilter}
              showNotification={showNotification}
              setLoading={setLoading}
            />
          </ProtectedRoute>
        )}
        {currentView === 'student-dashboard' && (
          <ProtectedRoute onNavigate={setActiveView}>
            <DashboardView
              onNavigate={setActiveView}
              setSelectedCourse={setSelectedCourse}
              setSelectedEnrollment={setSelectedEnrollment}
              showNotification={showNotification}
              setLoading={setLoading}
            />
          </ProtectedRoute>
        )}
        {currentView === 'course-player' && (
          <ProtectedRoute onNavigate={setActiveView}>
            <PlayerView
              selectedCourse={selectedCourse}
              selectedEnrollment={selectedEnrollment}
              onNavigate={setActiveView}
              showNotification={showNotification}
              setLoading={setLoading}
            />
          </ProtectedRoute>
        )}
        {currentView === 'certificates' && (
          <ProtectedRoute onNavigate={setActiveView}>
            <CertificatesView user={user} showNotification={showNotification} />
          </ProtectedRoute>
        )}
        {currentView === 'events' && (
          <ProtectedRoute onNavigate={setActiveView}>
            <EventsView
              user={user}
              onNavigate={setActiveView}
              showNotification={showNotification}
              setLoading={setLoading}
            />
          </ProtectedRoute>
        )}
        {currentView === 'admin-users' && (
          <ProtectedRoute onNavigate={setActiveView}>
            <AdminUsersView user={user} showNotification={showNotification} setLoading={setLoading} />
          </ProtectedRoute>
        )}
        {currentView === 'login' && (
          <LoginView
            onLoginSuccess={userData => {
              login(userData);
              setActiveView('home');
            }}
            onNavigate={setActiveView}
            showNotification={showNotification}
            setLoading={setLoading}
          />
        )}
        {currentView === 'signup' && <SignupView onNavigate={setActiveView} />}
        {currentView === 'change-password-force' && (
          <ForceChangePasswordView
            onLogout={handleLogout}
            onNavigate={setActiveView}
            showNotification={showNotification}
            setLoading={setLoading}
          />
        )}
      </main>
      <Footer />
      <ChangePasswordModal
        visible={changePasswordModalOpen}
        onClose={() => setChangePasswordModalOpen(false)}
        showNotification={showNotification}
        setLoading={setLoading}
      />
      <NotificationContainer
        notifications={notifications}
        onClose={id => setNotifications(prev => prev.filter(n => n.id !== id))}
      />
      <GlobalLoader visible={loading} />
      {user && <Chatbot />}
      <DevPlaybook user={user} showNotification={showNotification} setLoading={setLoading} onLogout={handleLogout} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
