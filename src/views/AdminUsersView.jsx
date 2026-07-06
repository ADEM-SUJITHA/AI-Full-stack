import React, { useState, useEffect } from 'react';
import API from '../api';

export default function AdminUsersView({ user, showNotification, setLoading }) {
  const [users, setUsers] = useState([]);
  const [loadingLocal, setLoadingLocal] = useState(true);
  
  // Search and filters
  const [searchTerm, setSearchTerm] = useState('');
  
  // Forms & Modal states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createEmail, setCreateEmail] = useState('');
  const [createRegNum, setCreateRegNum] = useState('');
  
  const [editingUser, setEditingUser] = useState(null); // User object being edited
  const [editName, setEditName] = useState('');
  const [editRegNum, setEditRegNum] = useState('');

  const loadUsers = async (silent = false) => {
    if (!silent) setLoadingLocal(true);
    try {
      const res = await API.adminGetUsers();
      // Handle array payload directly or unwrapped envelope data
      const usersData = Array.isArray(res) ? res : (res?.data || []);
      setUsers(usersData);
    } catch (err) {
      showNotification('Failed to fetch users: ' + err.message, 'danger');
    } finally {
      setLoadingLocal(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      loadUsers();
    }
  }, [user]);

  const handleCreateUserSubmit = async (e) => {
    e.preventDefault();
    if (!createName.trim() || !createEmail.trim()) {
      showNotification('Name and email are required!', 'warning');
      return;
    }

    setLoading(true);
    try {
      await API.adminCreateUser(createName.trim(), createEmail.trim(), createRegNum.trim());
      showNotification('Student account created successfully!', 'success');
      
      // Reset form
      setCreateName('');
      setCreateEmail('');
      setCreateRegNum('');
      setIsCreateOpen(false);
      
      // Reload list
      await loadUsers(true);
    } catch (err) {
      showNotification('Failed to create student: ' + err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUserSubmit = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    if (!editName.trim()) {
      showNotification('Name is required!', 'warning');
      return;
    }

    setLoading(true);
    try {
      await API.adminUpdateUser(editingUser._id, editName.trim(), editRegNum.trim());
      showNotification('Student details updated successfully!', 'success');
      setEditingUser(null);
      await loadUsers(true);
    } catch (err) {
      showNotification('Failed to update student: ' + err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (student) => {
    setEditingUser(student);
    setEditName(student.name || '');
    setEditRegNum(student.registerNumber || '');
  };

  // Filter users based on search
  const filteredUsers = users.filter(u => {
    const term = searchTerm.toLowerCase();
    return (
      (u.name || '').toLowerCase().includes(term) ||
      (u.email || '').toLowerCase().includes(term) ||
      (u.registerNumber || '').toLowerCase().includes(term)
    );
  });

  return (
    <section id="view-admin-users" className="section" style={{ display: 'block' }}>
      <div className="container">
        <h1 className="section-title">User Management</h1>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '40px', fontSize: '1.1rem', maxWidth: '600px', marginLeft: 'auto', marginRight: 'auto' }}>
          Create, update, and manage student registration numbers and details.
        </p>

        {/* Action Controls & Search bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
          <input 
            type="text" 
            className="input-control" 
            placeholder="Search by name, email, or register number..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ flexGrow: 1, maxWidth: '400px', padding: '10px 14px' }}
          />
          <button className="btn btn-primary" onClick={() => setIsCreateOpen(!isCreateOpen)}>
            <i className="fa-solid fa-user-plus"></i> Add New Student
          </button>
        </div>

        {/* Collapsible Create User Form Panel */}
        {isCreateOpen && (
          <div className="glass-card" style={{ marginBottom: '24px', border: '1px dashed var(--primary-purple)', background: 'rgba(124, 58, 237, 0.02)' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <i className="fa-solid fa-user-plus" style={{ color: 'var(--primary-purple)' }}></i> Create Student Account
            </h3>
            <form onSubmit={handleCreateUserSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', alignItems: 'end' }}>
              <div>
                <label className="label" style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Name</label>
                <input 
                  type="text" 
                  className="input-control" 
                  placeholder="e.g. Chinnu" 
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label" style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Email</label>
                <input 
                  type="email" 
                  className="input-control" 
                  placeholder="e.g. chinnu@example.com" 
                  value={createEmail}
                  onChange={(e) => setCreateEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label" style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Registration Number</label>
                <input 
                  type="text" 
                  className="input-control" 
                  placeholder="e.g. 23091A32F9" 
                  value={createRegNum}
                  onChange={(e) => setCreateRegNum(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" className="btn btn-primary" style={{ flexGrow: 1 }}>Save Student</button>
                <button type="button" className="btn btn-secondary" onClick={() => setIsCreateOpen(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Collapsible Edit User Form Panel */}
        {editingUser && (
          <div className="glass-card" style={{ marginBottom: '24px', border: '1px solid var(--primary-purple)', background: 'rgba(124, 58, 237, 0.04)' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <i className="fa-solid fa-user-pen" style={{ color: 'var(--primary-purple)' }}></i> Edit Student Profile
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Updating details for <strong>{editingUser.email}</strong> (Role: {editingUser.role || 'user'}).
            </p>
            <form onSubmit={handleUpdateUserSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', alignItems: 'end' }}>
              <div>
                <label className="label" style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Name</label>
                <input 
                  type="text" 
                  className="input-control" 
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label" style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Registration Number</label>
                <input 
                  type="text" 
                  className="input-control" 
                  placeholder="e.g. REG-2026-002"
                  value={editRegNum}
                  onChange={(e) => setEditRegNum(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" className="btn btn-primary" style={{ flexGrow: 1 }}>Update Details</button>
                <button type="button" className="btn btn-secondary" onClick={() => setEditingUser(null)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Main Users Table Grid */}
        <div className="glass-card">
          {loadingLocal ? (
            /* Shimmering Table Rows Skeleton */
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="skeleton-table-row" style={{ height: '48px', background: 'rgba(0,0,0,0.02)' }}>
                <div className="skeleton-base skeleton-table-cell" style={{ width: '25%' }}></div>
                <div className="skeleton-base skeleton-table-cell" style={{ width: '30%' }}></div>
                <div className="skeleton-base skeleton-table-cell" style={{ width: '15%' }}></div>
                <div className="skeleton-base skeleton-table-cell" style={{ width: '15%' }}></div>
                <div className="skeleton-base skeleton-table-cell" style={{ width: '15%' }}></div>
              </div>
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="skeleton-table-row">
                  <div className="skeleton-base skeleton-table-cell" style={{ width: '25%' }}></div>
                  <div className="skeleton-base skeleton-table-cell" style={{ width: '30%' }}></div>
                  <div className="skeleton-base skeleton-table-cell" style={{ width: '15%' }}></div>
                  <div className="skeleton-base skeleton-table-cell" style={{ width: '15%' }}></div>
                  <div className="skeleton-base skeleton-button" style={{ width: '80px', height: '28px' }}></div>
                </div>
              ))}
            </div>
          ) : filteredUsers.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '30px' }}>
              No students found matching your criteria.
            </p>
          ) : (
            <div className="table-wrapper">
              <table className="lms-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Register Number</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(student => (
                    <tr key={student._id}>
                      <td style={{ fontWeight: 600 }}>{student.name}</td>
                      <td>{student.email}</td>
                      <td style={{ textTransform: 'capitalize' }}>
                        <span className={`badge ${student.role === 'admin' ? 'badge-primary' : 'badge-secondary'}`} style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '11px' }}>
                          {student.role || 'user'}
                        </span>
                      </td>
                      <td style={{ fontFamily: 'monospace', fontWeight: 'bold', color: student.registerNumber ? 'var(--primary-purple)' : 'var(--text-muted)' }}>
                        {student.registerNumber || 'N/A'}
                      </td>
                      <td>
                        <button className="btn btn-secondary btn-sm" onClick={() => startEdit(student)}>
                          <i className="fa-solid fa-user-pen"></i> Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
