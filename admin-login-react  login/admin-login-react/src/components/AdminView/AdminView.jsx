import React from 'react';
import { Database, Trash2 } from 'lucide-react';

function AdminView({
  users,
  deleteNameQuery, setDeleteNameQuery,
  deleteEmailQuery, setDeleteEmailQuery,
  isBulkDeleteMode, setIsBulkDeleteMode,
  handleDeleteByName,
  handleDeleteByEmail,
  handleDeleteUser,
  handleCardClick,
  showToast
}) {
  return (
    <>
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

      {/* Deletion / Filter Panel */}
      <div className="filters-panel">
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

        <div className="filter-card">
          <h3>BULK INTERACTIVE DELETE</h3>
          <button 
            className={`bulk-toggle-btn ${isBulkDeleteMode ? 'active' : ''}`}
            onClick={() => {
              setIsBulkDeleteMode(!isBulkDeleteMode);
              showToast(
                !isBulkDeleteMode 
                  ? "Bulk mode active! Click any card to delete it." 
                  : "Bulk mode deactivated.", 
                "info"
              );
            }}
          >
            <span>🎯 CLICK CARDS TO DELETE</span>
          </button>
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
                <button 
                  className="card-delete-btn" 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteUser(user.id, user.name);
                  }}
                  title="Delete User"
                >
                  Delete
                </button>
                
                <div className="card-header-row">
                  <div className="user-avatar">
                    {user.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="db-id">
                    DATABASE ID: {user.id}
                  </div>
                </div>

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
                    <span className="detail-val">{user.college}</span>
                  </div>
                </div>
                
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
