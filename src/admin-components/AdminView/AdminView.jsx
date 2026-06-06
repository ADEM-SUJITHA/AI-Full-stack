import React, { useState } from 'react';
import { Database, Trash2, Pencil, X, Save } from 'lucide-react';

function UpdateUserModal({ user, onSave, onClose }) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [college, setCollege] = useState(user.college || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...user, name: name.trim(), email: email.trim(), college: college.trim() });
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9000,
      background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
    }} onClick={onClose}>
      <div style={{
        background: '#ffffff', borderRadius: '16px', padding: '32px',
        maxWidth: '440px', width: '100%', boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
        border: '1px solid #e2e8f0'
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: '10px',
            background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Pencil size={20} color="white" />
          </div>
          <div>
            <h3 style={{ fontWeight: 800, fontSize: '1.1rem', color: '#1e293b', margin: 0 }}>Update User</h3>
            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>Edit user details below</p>
          </div>
          <button onClick={onClose} style={{
            marginLeft: 'auto', background: 'none', border: 'none',
            cursor: 'pointer', color: '#94a3b8', fontSize: '1.4rem', lineHeight: 1
          }}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>Full Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              style={{
                width: '100%', padding: '10px 14px', border: '1px solid #e2e8f0',
                borderRadius: '8px', fontSize: '0.9rem', fontFamily: 'inherit',
                color: '#1e293b', boxSizing: 'border-box', transition: 'border-color 0.2s'
              }}
            />
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={{
                width: '100%', padding: '10px 14px', border: '1px solid #e2e8f0',
                borderRadius: '8px', fontSize: '0.9rem', fontFamily: 'inherit',
                color: '#1e293b', boxSizing: 'border-box'
              }}
            />
          </div>
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>College / Institution</label>
            <input
              type="text"
              value={college}
              onChange={e => setCollege(e.target.value)}
              placeholder="Optional"
              style={{
                width: '100%', padding: '10px 14px', border: '1px solid #e2e8f0',
                borderRadius: '8px', fontSize: '0.9rem', fontFamily: 'inherit',
                color: '#1e293b', boxSizing: 'border-box'
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="button" onClick={onClose} style={{
              flex: 1, padding: '11px', background: '#f1f5f9', color: '#475569',
              border: '1px solid #e2e8f0', borderRadius: '8px', fontWeight: 600,
              fontSize: '0.88rem', cursor: 'pointer', transition: 'background 0.15s'
            }}>Cancel</button>
            <button type="submit" style={{
              flex: 1, padding: '11px', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
              color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700,
              fontSize: '0.88rem', cursor: 'pointer', display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: '6px'
            }}>
              <Save size={15} /> Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AdminView({
  users,
  deleteNameQuery, setDeleteNameQuery,
  deleteEmailQuery, setDeleteEmailQuery,
  isBulkDeleteMode, setIsBulkDeleteMode,
  handleDeleteByName,
  handleDeleteByEmail,
  handleDeleteUser,
  handleUpdateUser,
  handleCardClick,
  showToast
}) {
  const [editingUser, setEditingUser] = useState(null);

  const onSaveUpdate = (updatedUser) => {
    handleUpdateUser(updatedUser);
    setEditingUser(null);
    showToast(`User ${updatedUser.name} updated!`, 'success');
  };

  return (
    <>
      {editingUser && (
        <UpdateUserModal
          user={editingUser}
          onSave={onSaveUpdate}
          onClose={() => setEditingUser(null)}
        />
      )}

      <header className="content-header">
        <div className="header-text">
          <h1>Admin Dashboard</h1>
          <p>Configure, register targets, and perform database deletion filters.</p>
        </div>
        <div className="header-stats">
          <div className="stat-card">
            <span className="stat-label">Database Count</span>
            <span className="stat-value">{users.length}</span>
          </div>
          {isBulkDeleteMode && (
            <div className="bulk-badge-active">
              <span>BULK MODE</span>
            </div>
          )}
        </div>
      </header>

      {/* Deletion / Filter Panel — 2-column layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '40px' }}>
        <div className="filter-card">
          <h3>TARGET DELETE BY NAME</h3>
          <div className="filter-input-row">
            <input
              type="text"
              placeholder="Enter user name..."
              value={deleteNameQuery}
              onChange={(e) => setDeleteNameQuery(e.target.value)}
            />
            <button onClick={handleDeleteByName} className="delete-match-btn">
              Delete Match
            </button>
          </div>
        </div>

        <div className="filter-card">
          <h3>TARGET DELETE BY EMAIL</h3>
          <div className="filter-input-row">
            <input
              type="email"
              placeholder="Enter user email..."
              value={deleteEmailQuery}
              onChange={(e) => setDeleteEmailQuery(e.target.value)}
            />
            <button onClick={handleDeleteByEmail} className="delete-match-btn">
              Delete Match
            </button>
          </div>
        </div>
      </div>

      {/* User Cards Grid */}
      <div className="database-section">
        {users.length === 0 ? (
          <div className="empty-state">
            <Database size={48} className="empty-icon" />
            <h3>No users in database</h3>
            <p>Click "+ CREATE USER" in the sidebar to add a new record.</p>
          </div>
        ) : (
          <div className={`users-grid ${isBulkDeleteMode ? 'bulk-active-grid' : ''}`}>
            {users.map((user) => (
              <div
                key={user.id}
                className={`user-card ${isBulkDeleteMode ? 'bulk-interactive-card' : ''}`}
                onClick={() => handleCardClick(user)}
              >
                {/* Card Header */}
                <div className="card-header-row">
                  <div className="user-avatar">
                    {user.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="db-id">
                    DATABASE ID: {user.id}
                  </div>
                </div>

                {/* Card Details */}
                <div className="card-details">
                  <div className="detail-item">
                    <span className="detail-label">NAME:</span>
                    <span className="detail-val">{user.name}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">EMAIL:</span>
                    <span className="detail-val">{user.email}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">COLLEGE:</span>
                    <span className="detail-val">{user.college || 'N/A'}</span>
                  </div>
                </div>

                {/* Action Buttons at Bottom of Card */}
                {!isBulkDeleteMode && (
                  <div style={{
                    display: 'flex', gap: '8px', marginTop: '18px',
                    paddingTop: '14px', borderTop: '1px solid #e2e8f0'
                  }}>
                    <button
                      style={{
                        flex: 1, padding: '8px 0',
                        background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                        color: 'white', border: 'none', borderRadius: '8px',
                        fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
                        transition: 'opacity 0.2s'
                      }}
                      onClick={(e) => { e.stopPropagation(); setEditingUser(user); }}
                      onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                      onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                    >
                      <Pencil size={13} /> Update
                    </button>
                    <button
                      style={{
                        flex: 1, padding: '8px 0',
                        background: 'rgba(239,68,68,0.08)',
                        color: '#ef4444', border: '1.5px solid rgba(239,68,68,0.25)',
                        borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700,
                        cursor: 'pointer', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', gap: '5px', transition: 'all 0.2s'
                      }}
                      onClick={(e) => { e.stopPropagation(); handleDeleteUser(user.id, user.name); }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#ef4444'; e.currentTarget.style.color = 'white'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; e.currentTarget.style.color = '#ef4444'; }}
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                )}

                {isBulkDeleteMode && (
                  <div className="bulk-card-overlay">
                    <Trash2 size={24} />
                    <span>Click to Delete</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default AdminView;

