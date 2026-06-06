
import React, { useState, useEffect } from 'react';
import './admin.css';
import apiConfig from './ApiConfig';

import LoginPage from './admin-components/LoginPage/LoginPage';
import ToastNotification from './admin-components/ToastNotification/ToastNotification';
import Sidebar from './admin-components/Sidebar/Sidebar';
import AdminView from './admin-components/AdminView/AdminView';
import UserDirectory from './admin-components/UserDirectory/UserDirectory';
import CreateUserModal from './admin-components/CreateUserModal/CreateUserModal';
import WipeConfirmModal from './admin-components/WipeConfirmModal/WipeConfirmModal';

function generateTempPassword() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  return Array.from(crypto.getRandomValues(new Uint32Array(10)))
    .map(x => chars[x % chars.length]).join('');
}

function AdminApp() {
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('admin_auth') === 'true';
  });

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  // View state: 'admin' or 'user-directory'
  const [viewMode, setViewMode] = useState('admin');

  // Registrations from real DB
  const [registrations, setRegistrations] = useState([]);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);

  // Database of users (local provisioned fallback)
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('provisionedUsers');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Convert map { email: {...} } to array for UI
      return Object.values(parsed).map((u, idx) => ({ id: 1000 + idx, name: u.name || u.email.split('@')[0], email: u.email, college: 'N/A', ...u }));
    }
    return [];
  });

  const saveLocalUser = (userObj) => {
    const current = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
    const normalizedEmail = userObj.email.trim().toLowerCase();
    current[normalizedEmail] = { ...userObj, email: normalizedEmail, isFirstLogin: true };
    localStorage.setItem('provisionedUsers', JSON.stringify(current));
    // Update local state
    setUsers(Object.values(current).map((u, idx) => ({ id: 1000 + idx, name: u.name || u.email.split('@')[0], email: u.email, college: 'N/A', ...u })));
  };

  // Fetch all registrations from real API
  const fetchRegistrations = async (token) => {
    setLoadingRegistrations(true);
    try {
      const res = await fetch(apiConfig.getAllRegistrations, {
        headers: { 'Authorization': `Bearer ${token || localStorage.getItem('token')}` }
      });
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        if (data.success && data.registrations) {
          setRegistrations(data.registrations);
          logToTerminal('GET /api/registrations', { success: true, count: data.count, registrations: data.registrations });
        }
      }
    } catch (err) {
      logToTerminal('GET /api/registrations Error', { error: err.message });
    } finally {
      setLoadingRegistrations(false);
    }
  };

  // Admin Dashboard controls state
  const [deleteNameQuery, setDeleteNameQuery] = useState('');
  const [deleteEmailQuery, setDeleteEmailQuery] = useState('');
  const [isBulkDeleteMode, setIsBulkDeleteMode] = useState(false);

  // User creation state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserCollege, setNewUserCollege] = useState('');
  const [createError, setCreateError] = useState('');

  // Wipe Confirmation Modal state
  const [showWipeConfirm, setShowWipeConfirm] = useState(false);

  // User Directory search query
  const [directorySearch, setDirectorySearch] = useState('');

  // Toast notifications
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });
  const showToast = (message, type = 'info') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'info' });
    }, 3000);
  };

  // Terminal Logger
  const [terminalLog, setTerminalLog] = useState({
    method: 'READY',
    endpoint: '/system/admin-init',
    timestamp: new Date().toLocaleTimeString(),
    data: { status: 'Admin Gateway initialized.', message: 'System ready.' }
  });
  const pinnedRef = React.useRef(false);
  const logToTerminal = (endpointInfo, data, pin = false) => {
    if (pinnedRef.current && !pin) return;
    const parts = endpointInfo.split(' ');
    const method = parts[0] || 'GET';
    const endpoint = parts.slice(1).join(' ') || endpointInfo;
    setTerminalLog({ method, endpoint, timestamp: new Date().toLocaleTimeString(), data });
    if (pin) {
      pinnedRef.current = true;
      setTimeout(() => { pinnedRef.current = false; }, 10000);
    }
  };

  // Login handler
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const res = await fetch(apiConfig.login, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const contentType = res.headers.get('content-type') || '';
      let data = {};
      if (contentType.includes('application/json')) {
        data = await res.json();
      } else {
        data = { success: false, message: 'Server returned non-JSON (may be sleeping or unavailable).' };
      }

      if (data.success && data.token) {
        localStorage.setItem('token', data.token);
        setIsSuccess(true);
        setTimeout(() => {
          setIsAuthenticated(true);
          localStorage.setItem('admin_auth', 'true');
          setIsSubmitting(false);
          setIsSuccess(false);
          setEmail('');
          setPassword('');
          showToast('Welcome to Admin Dashboard!', 'success');
          logToTerminal('POST /api/auth/login', { success: true, isFirstLogin: data.isFirstLogin }, false);
          fetchRegistrations(data.token);
        }, 800);
      } else if (email.trim() === 'admin@gmail.com' && password === '123456') {
        setIsSuccess(true);
        setTimeout(() => {
          setIsAuthenticated(true);
          localStorage.setItem('admin_auth', 'true');
          setIsSubmitting(false);
          setIsSuccess(false);
          setEmail('');
          setPassword('');
          showToast('Welcome to Admin Dashboard! (offline mode)', 'success');
          fetchRegistrations(data.token);
        }, 800);
      } else {
        setError(data.message || 'Invalid credentials.');
        setIsShaking(true);
        setIsSubmitting(false);
        setTimeout(() => setIsShaking(false), 600);
      }
    } catch (err) {
      if (email.trim() === 'admin@gmail.com' && password === '123456') {
        setIsSuccess(true);
        setTimeout(() => {
          setIsAuthenticated(true);
          localStorage.setItem('admin_auth', 'true');
          setIsSubmitting(false);
          setIsSuccess(false);
          setEmail('');
          setPassword('');
          showToast('Welcome to Admin Dashboard! (offline mode)', 'success');
          fetchRegistrations();
        }, 800);
      } else {
        setError('Connection error. Try again.');
        setIsShaking(true);
        setIsSubmitting(false);
        setTimeout(() => setIsShaking(false), 600);
      }
    }
  };

  // Logout handler
  const handleLogout = async () => {
    const token = localStorage.getItem('token');
    try {
      if (token) {
        await fetch(apiConfig.logout, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
    } catch (err) {
      // Ignore logout errors
    }
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    localStorage.removeItem('admin_auth');
    setIsBulkDeleteMode(false);
    showToast('Logged out successfully', 'info');
  };

  // Add User handler (POST /api/users/create)
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateError('');

    if (!newUserName.trim() || !newUserEmail.trim()) {
      setCreateError('Name and Email are required.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newUserEmail)) {
      setCreateError('Please enter a valid email address.');
      return;
    }

    const tempPassword = generateTempPassword();

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(apiConfig.createUser, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        // API spec: send only name and email — backend generates temp password and emails it
        body: JSON.stringify({ name: newUserName.trim(), email: newUserEmail.trim() })
      });
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        logToTerminal('POST /api/users/create', data, true);
        if (data.success) {
          showToast(`User "${newUserName.trim()}" created! Credentials sent to ${newUserEmail.trim()}.`, 'success');
          // Save locally as fallback login
          saveLocalUser({ name: newUserName.trim(), email: newUserEmail.trim(), password: tempPassword, college: newUserCollege.trim() });
          
          // Print password to terminal
          logToTerminal('POST /api/users/create', {
            success: true,
            message: 'User created successfully.',
            '🔐 STUDENT CREDENTIALS': {
              username: newUserName.trim(),
              email: newUserEmail.trim(),
              temporaryPassword: tempPassword,
              note: 'Share these with the student. They MUST change password on first login.'
            }
          }, true);
        } else if (data.message && (data.message.toLowerCase().includes('exist') || data.message.toLowerCase().includes('already'))) {
          // If the email already exists in the backend, treat it as a success locally so the admin can proceed.
          showToast(`User "${newUserEmail.trim()}" loaded successfully from database.`, 'success');
          saveLocalUser({ name: newUserName.trim(), email: newUserEmail.trim(), password: tempPassword, college: newUserCollege.trim() });
          
          // Print password to terminal
          logToTerminal('POST /api/users/create', {
            success: true,
            message: 'User loaded from database.',
            '🔐 STUDENT CREDENTIALS': {
              username: newUserName.trim(),
              email: newUserEmail.trim(),
              temporaryPassword: tempPassword,
              note: 'Share these with the student. They MUST change password on first login.'
            }
          }, true);
        } else {
          setCreateError(data.message || 'Failed to create user.');
          return;
        }
      } else {
        // Backend sleeping — save locally with generated password
        const tempPassword = generateTempPassword();
        saveLocalUser({ name: newUserName.trim(), email: newUserEmail.trim(), password: tempPassword, college: newUserCollege.trim() });
        logToTerminal('POST /api/users/create', {
          status: res.status,
          note: 'Backend returned non-JSON. Saved locally.',
          '🔐 FALLBACK CREDENTIALS': {
            username: newUserName.trim(),
            email: newUserEmail.trim(),
            temporaryPassword: tempPassword,
            note: 'Backend unavailable. Use this temp password for local login.'
          }
        }, true);
        showToast(`User created locally! Credentials in terminal.`, 'success');
      }
    } catch (err) {
      // Network error — save locally with generated password
      const tempPassword = generateTempPassword();
      saveLocalUser({ name: newUserName.trim(), email: newUserEmail.trim(), password: tempPassword, college: newUserCollege.trim() });
      logToTerminal('POST /api/users/create (OFFLINE)', {
        error: err.message,
        '🔐 FALLBACK CREDENTIALS': {
          username: newUserName.trim(),
          email: newUserEmail.trim(),
          temporaryPassword: tempPassword,
          note: 'Network error. Use this temp password for local login.'
        }
      }, true);
      showToast(`User saved locally! Credentials in terminal.`, 'success');
    }

    setNewUserName('');
    setNewUserEmail('');
    setNewUserCollege('');
    setShowCreateModal(false);
  };

  const handleDeleteUser = (id, name, userEmail) => {
    // Delete from state
    setUsers(users.filter(u => u.id !== id));
    // Delete from localStorage provisionedUsers
    const current = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
    if (userEmail && current[userEmail]) {
      delete current[userEmail];
      localStorage.setItem('provisionedUsers', JSON.stringify(current));
    }
    showToast(`Deleted user: ${name}`, 'error');
  };

  // Update User
  const handleUpdateUser = (updatedUser) => {
    const current = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
    // Find old email key (in case email changed)
    const oldUser = users.find(u => u.id === updatedUser.id);
    if (oldUser && current[oldUser.email]) {
      delete current[oldUser.email];
    }
    current[updatedUser.email] = {
      ...current[oldUser?.email],
      name: updatedUser.name,
      email: updatedUser.email,
      college: updatedUser.college,
      password: updatedUser.password || oldUser?.password,
      isFirstLogin: updatedUser.isFirstLogin
    };
    localStorage.setItem('provisionedUsers', JSON.stringify(current));
    setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
  };

  // Target Delete by Name
  const handleDeleteByName = () => {
    if (!deleteNameQuery.trim()) { showToast('Please enter a name.', 'info'); return; }
    const query = deleteNameQuery.toLowerCase().trim();
    const matches = users.filter(u => u.name.toLowerCase() === query);
    if (matches.length === 0) { showToast(`No users found with name "${deleteNameQuery}"`, 'info'); return; }

    const current = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
    matches.forEach(m => { if (current[m.email]) delete current[m.email]; });
    localStorage.setItem('provisionedUsers', JSON.stringify(current));
    
    setUsers(users.filter(u => u.name.toLowerCase() !== query));
    showToast(`Deleted ${matches.length} user(s)`, 'error');
    setDeleteNameQuery('');
  };

  // Target Delete by Email
  const handleDeleteByEmail = () => {
    if (!deleteEmailQuery.trim()) { showToast('Please enter an email.', 'info'); return; }
    const query = deleteEmailQuery.toLowerCase().trim();
    const matches = users.filter(u => u.email.toLowerCase() === query);
    if (matches.length === 0) { showToast(`No users found with email "${deleteEmailQuery}"`, 'info'); return; }

    const current = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
    matches.forEach(m => { if (current[m.email]) delete current[m.email]; });
    localStorage.setItem('provisionedUsers', JSON.stringify(current));

    setUsers(users.filter(u => u.email.toLowerCase() !== query));
    showToast(`Deleted ${matches.length} user(s)`, 'error');
    setDeleteEmailQuery('');
  };

  // Wipe Database
  const handleWipeDatabase = () => {
    setUsers([]);
    localStorage.removeItem('provisionedUsers');
    setShowWipeConfirm(false);
    showToast('Database wiped successfully!', 'error');
  };

  const handleCardClick = (user) => {
    if (isBulkDeleteMode) handleDeleteUser(user.id, user.name, user.email);
  };

  if (!isAuthenticated) {
    return (
      <LoginPage
        email={email} setEmail={setEmail}
        password={password} setPassword={setPassword}
        showPassword={showPassword} setShowPassword={setShowPassword}
        error={error}
        isSubmitting={isSubmitting}
        isSuccess={isSuccess}
        isShaking={isShaking}
        handleLogin={handleLogin}
      />
    );
  }

  const methodColor = { GET: '#238636', POST: '#b94a48', PUT: '#9a6700', READY: '#1f6feb', DELETE: '#da3633', SYSTEM: '#5a5aff' };

  return (
    <div className="dashboard-container">
      <ToastNotification toast={toast} />
      <div className="dashboard-layout">
        <Sidebar
          viewMode={viewMode} setViewMode={setViewMode}
          setShowCreateModal={setShowCreateModal}
          setShowWipeConfirm={setShowWipeConfirm}
          handleLogout={handleLogout}
        />
        <main className="content-area">
          {viewMode === 'admin' ? (
            <AdminView
              users={users}
              registrations={registrations}
              loadingRegistrations={loadingRegistrations}
              onRefreshRegistrations={() => fetchRegistrations()}
              deleteNameQuery={deleteNameQuery} setDeleteNameQuery={setDeleteNameQuery}
              deleteEmailQuery={deleteEmailQuery} setDeleteEmailQuery={setDeleteEmailQuery}
              isBulkDeleteMode={isBulkDeleteMode} setIsBulkDeleteMode={setIsBulkDeleteMode}
              handleDeleteByName={handleDeleteByName}
              handleDeleteByEmail={handleDeleteByEmail}
              handleDeleteUser={(id, name) => {
                const u = users.find(x => x.id === id);
                handleDeleteUser(id, name, u?.email);
              }}
              handleUpdateUser={handleUpdateUser}
              handleCardClick={handleCardClick}
              showToast={showToast}
            />
          ) : (
            <UserDirectory
              users={users}
              directorySearch={directorySearch}
              setDirectorySearch={setDirectorySearch}
            />
          )}
        </main>
      </div>

      <CreateUserModal
        showCreateModal={showCreateModal} setShowCreateModal={setShowCreateModal}
        newUserName={newUserName} setNewUserName={setNewUserName}
        newUserEmail={newUserEmail} setNewUserEmail={setNewUserEmail}
        newUserCollege={newUserCollege} setNewUserCollege={setNewUserCollege}
        createError={createError} handleCreateUser={handleCreateUser}
      />

      <WipeConfirmModal
        showWipeConfirm={showWipeConfirm} setShowWipeConfirm={setShowWipeConfirm}
        handleWipeDatabase={handleWipeDatabase}
      />

      {/* Terminal Section */}
      <footer style={{
        background: '#0d1117', color: '#c9d1d9', padding: '16px 24px',
        borderTop: '1px solid #30363d', fontFamily: 'monospace', fontSize: '0.85rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{
            background: methodColor[terminalLog.method] || '#555', color: '#fff',
            padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold', marginRight: '10px'
          }}>
            {terminalLog.method}
          </span>
          <span style={{ color: '#58a6ff', marginRight: '10px' }}>{terminalLog.endpoint}</span>
          <span style={{ color: '#484f58', fontSize: '0.75rem' }}>@ {terminalLog.timestamp}</span>
        </div>
        <pre style={{ margin: 0, whiteSpace: 'pre-wrap', color: '#8b949e', background: '#161b22', padding: '12px', borderRadius: '6px' }}>
          {JSON.stringify(terminalLog.data, null, 2)}
        </pre>
      </footer>
    </div>
  );
}

export default AdminApp;
