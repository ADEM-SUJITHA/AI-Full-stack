import React from 'react';
import { 
  UserCheck, Plus, Database, LayoutDashboard, Calendar, FolderTree, BookOpen, 
  Users, Award, ClipboardList, LogOut
} from 'lucide-react';

function Sidebar({ activeTab, setActiveTab, setShowCreateModal, setShowWipeConfirm, handleLogout }) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'events', name: 'Events', icon: Calendar },
    { id: 'hierarchy', name: 'Hierarchy', icon: FolderTree },
    { id: 'content', name: 'Content', icon: BookOpen },
    { id: 'enrollments', name: 'Enrollments', icon: ClipboardList },
    { id: 'certificates', name: 'Certificates', icon: Award },
    { id: 'user-directory', name: 'User Directory', icon: Users },
  ];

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
          <span>CREATE USER</span>
        </button>

        <button 
          className="action-btn wipe-btn"
          onClick={() => setShowWipeConfirm(true)}
        >
          <Database size={16} />
          <span>WIPE ENTIRE DATABASE</span>
        </button>

        {/* Navigation list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '24px' }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: isActive ? 'var(--accent)' : 'transparent',
                  color: isActive ? 'white' : 'var(--text-muted)',
                  border: 'none',
                  borderRadius: '12px',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  textAlign: 'left',
                  transition: 'all 0.2s',
                  fontFamily: "'Inter', sans-serif"
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = '#f1f5f9';
                    e.currentTarget.style.color = 'var(--text-main)';
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--text-muted)';
                  }
                }}
              >
                <Icon size={18} style={{ opacity: isActive ? 1 : 0.7 }} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="sidebar-bottom" style={{ marginTop: 'auto', paddingTop: '16px' }}>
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
