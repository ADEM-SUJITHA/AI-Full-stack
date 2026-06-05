import React from 'react';
import { X, AlertTriangle } from 'lucide-react';

function WipeConfirmModal({ showWipeConfirm, setShowWipeConfirm, handleWipeDatabase }) {
  if (!showWipeConfirm) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-card wipe-confirm-card">
        <div className="modal-header">
          <h2 className="error-title">Wipe Database?</h2>
          <button className="close-modal-btn" onClick={() => setShowWipeConfirm(false)}>
            <X size={20} />
          </button>
        </div>
        
        <div className="modal-body">
          <AlertTriangle className="wipe-warning-icon" size={48} />
          <p>Are you absolutely sure you want to delete all user records? This action is permanent and cannot be undone.</p>
        </div>

        <div className="modal-actions">
          <button 
            type="button" 
            className="modal-btn cancel-btn"
            onClick={() => setShowWipeConfirm(false)}
          >
            Cancel
          </button>
          <button 
            type="button" 
            className="modal-btn confirm-wipe-btn"
            onClick={handleWipeDatabase}
          >
            Wipe Everything
          </button>
        </div>
      </div>
    </div>
  );
}

export default WipeConfirmModal;
