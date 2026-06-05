import React from 'react';
import { Plus, Database, ArrowRight, LogOut, UserCheck } from 'lucide-react';

function Sidebar({ viewMode, setViewMode, setShowCreateModal, setShowWipeConfirm, handleLogout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="admin-badge">
          <UserCheck size={20} />
          <span>Admin Actions</span>
        </div>

        <button 
          className="action-btn create-btn"
          onClick={() => setShowCreateModal(true)}
        >
          <Plus size={18} />
          <span>+ CREATE USER</span>
        </button>

        <button 
          className="action-btn wipe-btn"
          onClick={() => setShowWipeConfirm(true)}
        >
          <Database size={16} />
          <span>WIPE ENTIRE DATABASE</span>
        </button>
      </div>

      <div className="sidebar-bottom">
        {viewMode === 'admin' ? (
          <button 
            className="action-btn directory-btn"
            onClick={() => setViewMode('user-directory')}
          >
            <span>GO TO USER DIRECTORY</span>
            <ArrowRight size={16} />
          </button>
        ) : (
          <button 
            className="action-btn directory-btn admin-view-btn"
            onClick={() => setViewMode('admin')}
          >
            <span>BACK TO DASHBOARD</span>
            <ArrowRight size={16} style={{ transform: 'rotate(180deg)' }} />
          </button>
        )}

        <button 
          className="action-btn logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={16} />
          <span>LOGOUT</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
