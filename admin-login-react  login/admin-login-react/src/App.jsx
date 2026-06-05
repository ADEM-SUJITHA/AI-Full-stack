import React, { useState, useEffect } from 'react';

import LoginPage from './components/LoginPage/LoginPage';
import ToastNotification from './components/ToastNotification/ToastNotification';
import Sidebar from './components/Sidebar/Sidebar';
import AdminView from './components/AdminView/AdminView';
import UserDirectory from './components/UserDirectory/UserDirectory';
import CreateUserModal from './components/CreateUserModal/CreateUserModal';
import WipeConfirmModal from './components/WipeConfirmModal/WipeConfirmModal';

function App() {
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

  // Database of users
  const [users, setUsers] = useState(() => {
    const savedUsers = localStorage.getItem('admin_users');
    if (savedUsers) {
      return JSON.parse(savedUsers);
    }
    return [
      { id: 4051, name: 'srtfserf', email: 'sevgdf@gmail.com', college: 'srctwfd' },
      { id: 9399, name: 'ertwfdsz', email: 'palletisreedharreddy5@gmail.com', college: 'asfcasds' },
      { id: 2504, name: 'nani', email: 'rnani7046@gmail.com', college: 'yjtcuyvtbjn' },
      { id: 7057, name: 'werfwef', email: 'werfwef@gmail.com', college: 'asdsa' }
    ];
  });

  // Sync users to localStorage
  useEffect(() => {
    localStorage.setItem('admin_users', JSON.stringify(users));
  }, [users]);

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

  // Login handler
  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    setTimeout(() => {
      if (email.trim() === 'admin@gmail.com' && password === '123456') {
        setIsSuccess(true);
        setTimeout(() => {
          setIsAuthenticated(true);
          localStorage.setItem('admin_auth', 'true');
          setIsSubmitting(false);
          setIsSuccess(false);
          setEmail('');
          setPassword('');
          showToast('Welcome to Admin Dashboard!', 'success');
        }, 800);
      } else {
        setError('Invalid credentials. Please use the provided admin credentials.');
        setIsShaking(true);
        setIsSubmitting(false);
        setTimeout(() => setIsShaking(false), 600);
      }
    }, 1200);
  };

  // Logout handler
  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('admin_auth');
    setIsBulkDeleteMode(false);
    showToast('Logged out successfully', 'info');
  };

  // Add User handler
  const handleCreateUser = (e) => {
    e.preventDefault();
    setCreateError('');

    if (!newUserName.trim() || !newUserEmail.trim() || !newUserCollege.trim()) {
      setCreateError('All fields are required.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newUserEmail)) {
      setCreateError('Please enter a valid email address.');
      return;
    }

    const randomId = Math.floor(1000 + Math.random() * 9000);
    const newUser = {
      id: randomId,
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      college: newUserCollege.trim()
    };

    setUsers([newUser, ...users]);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserCollege('');
    setShowCreateModal(false);
    showToast(`User ${newUser.name} created successfully!`, 'success');
  };

  // Delete Individual User
  const handleDeleteUser = (id, name) => {
    setUsers(users.filter(u => u.id !== id));
    showToast(`Deleted user: ${name}`, 'error');
  };

  // Target Delete by Name
  const handleDeleteByName = () => {
    if (!deleteNameQuery.trim()) {
      showToast('Please enter a name to delete.', 'info');
      return;
    }
    const query = deleteNameQuery.toLowerCase().trim();
    const matches = users.filter(u => u.name.toLowerCase() === query);

    if (matches.length === 0) {
      showToast(`No users found with name "${deleteNameQuery}"`, 'info');
      return;
    }

    setUsers(users.filter(u => u.name.toLowerCase() !== query));
    showToast(`Deleted ${matches.length} user(s) matching "${deleteNameQuery}"`, 'error');
    setDeleteNameQuery('');
  };

  // Target Delete by Email
  const handleDeleteByEmail = () => {
    if (!deleteEmailQuery.trim()) {
      showToast('Please enter an email to delete.', 'info');
      return;
    }
    const query = deleteEmailQuery.toLowerCase().trim();
    const matches = users.filter(u => u.email.toLowerCase() === query);

    if (matches.length === 0) {
      showToast(`No users found with email "${deleteEmailQuery}"`, 'info');
      return;
    }

    setUsers(users.filter(u => u.email.toLowerCase() !== query));
    showToast(`Deleted ${matches.length} user(s) matching "${deleteEmailQuery}"`, 'error');
    setDeleteEmailQuery('');
  };

  // Wipe Database
  const handleWipeDatabase = () => {
    setUsers([]);
    setShowWipeConfirm(false);
    showToast('Database wiped successfully!', 'error');
  };

  // Handle Card Click (Bulk Interactive Delete)
  const handleCardClick = (user) => {
    if (isBulkDeleteMode) {
      handleDeleteUser(user.id, user.name);
    }
  };

  // Show Login page if not authenticated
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

  // Main Dashboard
  return (
    <div className="dashboard-container">

      {/* Toast Notification */}
      <ToastNotification toast={toast} />

      {/* Main Layout Grid */}
      <div className="dashboard-layout">

        {/* LEFT SIDEBAR */}
        <Sidebar
          viewMode={viewMode}
          setViewMode={setViewMode}
          setShowCreateModal={setShowCreateModal}
          setShowWipeConfirm={setShowWipeConfirm}
          handleLogout={handleLogout}
        />

        {/* RIGHT CONTENT AREA */}
        <main className="content-area">
          {viewMode === 'admin' ? (
            <AdminView
              users={users}
              deleteNameQuery={deleteNameQuery} setDeleteNameQuery={setDeleteNameQuery}
              deleteEmailQuery={deleteEmailQuery} setDeleteEmailQuery={setDeleteEmailQuery}
              isBulkDeleteMode={isBulkDeleteMode} setIsBulkDeleteMode={setIsBulkDeleteMode}
              handleDeleteByName={handleDeleteByName}
              handleDeleteByEmail={handleDeleteByEmail}
              handleDeleteUser={handleDeleteUser}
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

      {/* CREATE USER MODAL */}
      <CreateUserModal
        showCreateModal={showCreateModal}
        setShowCreateModal={setShowCreateModal}
        newUserName={newUserName} setNewUserName={setNewUserName}
        newUserEmail={newUserEmail} setNewUserEmail={setNewUserEmail}
        newUserCollege={newUserCollege} setNewUserCollege={setNewUserCollege}
        createError={createError}
        handleCreateUser={handleCreateUser}
      />

      {/* WIPE CONFIRMATION MODAL */}
      <WipeConfirmModal
        showWipeConfirm={showWipeConfirm}
        setShowWipeConfirm={setShowWipeConfirm}
        handleWipeDatabase={handleWipeDatabase}
      />
    </div>
  );
}

export default App;
