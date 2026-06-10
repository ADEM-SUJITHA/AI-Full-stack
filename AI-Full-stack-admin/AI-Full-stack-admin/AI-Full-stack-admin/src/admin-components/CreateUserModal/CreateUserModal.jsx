import React from 'react';
import { X, AlertTriangle } from 'lucide-react';

function CreateUserModal({
  showCreateModal,
  setShowCreateModal,
  newUserName, setNewUserName,
  newUserEmail, setNewUserEmail,
  newUserCollege, setNewUserCollege,
  createError,
  handleCreateUser
}) {
  if (!showCreateModal) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-header">
          <h2>Create New User</h2>
          <button className="close-modal-btn" onClick={() => setShowCreateModal(false)}>
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleCreateUser} className="modal-form">
          {createError && (
            <div className="modal-error-message">
              <AlertTriangle size={16} />
              <span>{createError}</span>
            </div>
          )}
          
          <div className="input-group">
            <label htmlFor="newUserName">Full Name</label>
            <input 
              type="text" 
              id="newUserName" 
              placeholder="e.g. nani"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              required 
            />
          </div>

          <div className="input-group">
            <label htmlFor="newUserEmail">Email Address</label>
            <input 
              type="email" 
              id="newUserEmail" 
              placeholder="e.g. rnani7046@gmail.com"
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              required 
            />
          </div>

          <div className="input-group">
            <label htmlFor="newUserCollege">College</label>
            <input 
              type="text" 
              id="newUserCollege" 
              placeholder="e.g. yjtcuyvtbjn"
              value={newUserCollege}
              onChange={(e) => setNewUserCollege(e.target.value)}
              required 
            />
          </div>


          <div className="modal-actions">
            <button 
              type="button" 
              className="modal-btn cancel-btn"
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </button>
            <button type="submit" className="modal-btn submit-btn">
              Create User
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateUserModal;
