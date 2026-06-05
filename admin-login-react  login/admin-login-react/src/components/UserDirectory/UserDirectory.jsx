import React from 'react';
import { Users } from 'lucide-react';

function UserDirectory({ users, directorySearch, setDirectorySearch }) {
  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(directorySearch.toLowerCase()) ||
    u.email.toLowerCase().includes(directorySearch.toLowerCase()) ||
    u.college.toLowerCase().includes(directorySearch.toLowerCase()) ||
    u.id.toString().includes(directorySearch)
  );

  return (
    <div className="directory-view-container">
      <header className="content-header">
        <div className="header-text">
          <h1>User Directory</h1>
          <p>Search and inspect active registered users in the database.</p>
        </div>
        <div className="header-stats">
          <div className="stat-card">
            <span className="stat-label">Active Directory Profiles</span>
            <span className="stat-value">{users.length}</span>
          </div>
        </div>
      </header>

      <div className="directory-search-wrapper">
        <input 
          type="text" 
          placeholder="Search by ID, name, email or college..."
          value={directorySearch}
          onChange={(e) => setDirectorySearch(e.target.value)}
          className="directory-search-bar"
        />
      </div>

      {filteredUsers.length === 0 ? (
        <div className="empty-state">
          <Users size={48} className="empty-icon" />
          <h3>No matches found</h3>
          <p>Try searching for a different keyword or ID.</p>
        </div>
      ) : (
        <div className="users-grid directory-grid">
          {filteredUsers.map((user) => (
            <div key={user.id} className="user-card directory-card">
              <div className="card-header-row">
                <div className="user-avatar directory-avatar">
                  {user.name.substring(0, 2).toUpperCase()}
                </div>
                <div className="db-id">
                  ID: #{user.id}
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default UserDirectory;
