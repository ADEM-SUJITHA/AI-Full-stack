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
  registrations = [],
  loadingRegistrations = false,
  onRefreshRegistrations,
  deleteNameQuery, setDeleteNameQuery,
  deleteEmailQuery, setDeleteEmailQuery,
  isBulkDeleteMode, setIsBulkDeleteMode,
  handleDeleteByName,
  handleDeleteByEmail,
  handleDeleteUser,
  handleUpdateUser,
  handleCardClick,
  showToast,
  terminalLogs = [],
  onClearTerminal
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
            <span className="stat-label">Provisioned Users</span>
            <span className="stat-value">{users.length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Total Registrations</span>
            <span className="stat-value">{registrations.length}</span>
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

      {/* ── Registrations from Real API ── */}
      <div style={{ marginTop: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>📋 Student Registrations</h2>
            <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '4px 0 0 0' }}>
              Live data from database — {registrations.length} record{registrations.length !== 1 ? 's' : ''} found
            </p>
          </div>
          <button
            onClick={onRefreshRegistrations}
            disabled={loadingRegistrations}
            style={{
              padding: '8px 16px', borderRadius: '8px',
              background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
              color: 'white', border: 'none', fontWeight: 700,
              fontSize: '0.82rem', cursor: 'pointer',
              opacity: loadingRegistrations ? 0.6 : 1,
              transition: 'opacity 0.2s'
            }}
          >
            {loadingRegistrations ? '⏳ Loading...' : '🔄 Refresh'}
          </button>
        </div>

        {loadingRegistrations ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>⏳</div>
            Loading registrations from database…
          </div>
        ) : registrations.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '40px 20px',
            border: '2px dashed #e2e8f0', borderRadius: '12px', color: '#94a3b8'
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>📋</div>
            <p style={{ margin: 0, fontWeight: 600 }}>No registrations yet</p>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem' }}>Click "Refresh" to load from database.</p>
          </div>
        ) : (
          <div style={{
            background: '#ffffff', border: '1px solid #e2e8f0',
            borderRadius: '12px', overflow: 'hidden',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)'
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ background: 'linear-gradient(135deg,#f8fafc,#f1f5f9)' }}>
                  {['#', 'Student', 'Email', 'Event', 'Registered At'].map(h => (
                    <th key={h} style={{
                      padding: '12px 16px', textAlign: 'left', fontWeight: 700,
                      fontSize: '0.72rem', textTransform: 'uppercase',
                      letterSpacing: '0.06em', color: '#475569',
                      borderBottom: '1px solid #e2e8f0'
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {registrations.map((reg, idx) => {
                  const eventObj = reg.eventId && typeof reg.eventId === 'object' ? reg.eventId : null;
                  return (
                    <tr key={reg._id} style={{
                      borderBottom: idx < registrations.length - 1 ? '1px solid #f1f5f9' : 'none',
                      transition: 'background 0.15s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '12px 16px', color: '#94a3b8', fontWeight: 600, fontSize: '0.78rem' }}>{idx + 1}</td>
                      <td style={{ padding: '12px 16px', fontWeight: 700, color: '#1e293b' }}>
                        {reg.studentName || '—'}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#475569', fontSize: '0.82rem' }}>
                        {reg.email || '—'}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {eventObj ? (
                          <div>
                            <div style={{ fontWeight: 600, color: '#6366f1', fontSize: '0.85rem' }}>{eventObj.name || 'Unnamed'}</div>
                            {eventObj.location && <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '2px' }}>📍 {eventObj.location}</div>}
                          </div>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>
                            ID: {(reg.eventId || '—').toString().slice(0, 12)}…
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#64748b', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                        {reg.registeredAt
                          ? new Date(reg.registeredAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                          : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Live Terminal Console ── */}
      <div style={{ marginTop: '40px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="live-terminal-pulse" style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }}></span>
              💻 Developer Live Terminal Console
            </h2>
            <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '4px 0 0 0' }}>
              Real-time server log responses for user creations and system actions.
            </p>
          </div>
          <button
            onClick={onClearTerminal}
            style={{
              padding: '6px 14px', borderRadius: '8px',
              background: '#fee2e2', color: '#ef4444', border: '1px solid #fca5a5',
              fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#ef4444'; e.currentTarget.style.color = 'white'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.color = '#ef4444'; }}
          >
            Clear Console
          </button>
        </div>

        <div className="terminal-screen" style={{
          background: '#0f172a', border: '1.5px solid #1e293b', borderRadius: '12px',
          padding: '20px', fontFamily: '"Fira Code", monospace, "Courier New"', fontSize: '0.8rem',
          color: '#38bdf8', minHeight: '260px', maxHeight: '400px', overflowY: 'auto',
          boxShadow: 'inset 0 4px 20px rgba(0,0,0,0.5), 0 10px 30px rgba(0,0,0,0.15)',
          position: 'relative'
        }}>
          {/* Terminal Screen Scanline Effect */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
            background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))',
            backgroundSize: '100% 4px, 6px 100%', pointerEvents: 'none', borderRadius: '12px'
          }}></div>

          <div style={{ color: '#64748b', borderBottom: '1px dashed #1e293b', paddingBottom: '10px', marginBottom: '14px', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
            <span>LMS DEV TERMINAL v1.0.0</span>
            <span>SYSTEM ONLINE</span>
          </div>

          {terminalLogs.length === 0 ? (
            <div style={{ color: '#475569', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '160px' }}>
              <div>// No terminal logs recorded yet.</div>
              <div style={{ fontSize: '0.75rem', marginTop: '6px' }}>Provision a new user to capture the live server request payload here.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {terminalLogs.map((log, index) => (
                <div key={index} style={{ borderBottom: '1px solid #1e293b', paddingBottom: '10px' }}>
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '6px', fontSize: '0.75rem' }}>
                    <span style={{ color: '#10b981', fontWeight: 'bold' }}>[SUCCESS]</span>
                    <span style={{ color: '#64748b' }}>timestamp: {log.timestamp || new Date().toLocaleTimeString()}</span>
                  </div>
                  <pre style={{
                    margin: 0, background: '#1e293b', padding: '12px', borderRadius: '8px',
                    color: '#f8fafc', overflowX: 'auto', border: '1px solid #334155',
                    whiteSpace: 'pre-wrap', wordBreak: 'break-all'
                  }}>
                    {JSON.stringify(log, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default AdminView;

