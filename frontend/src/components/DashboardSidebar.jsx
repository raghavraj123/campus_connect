import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CloseIcon, MenuIcon } from './Icons';

export default function DashboardSidebar() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const closeSidebar = () => setMobileSidebarOpen(false);

  return (
    <>
      <div className="admin-mobile-bar">
        <span style={{ fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
          Admin Workspace
        </span>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen((prev) => !prev)}
          aria-label="Toggle admin sidebar"
          style={{
            border: '1px solid rgba(255,255,255,0.25)',
            background: 'transparent',
            color: '#ffffff',
            borderRadius: '8px',
            padding: '0.35rem 0.55rem',
            display: 'inline-flex',
          }}
        >
          {mobileSidebarOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
        </button>
      </div>

      <aside className={`admin-sidebar ${mobileSidebarOpen ? 'open' : ''}`} aria-label="Admin sidebar">
        <div className="admin-sidebar-title">Organizer Panel</div>

        <NavLink
          to="/admin"
          end
          className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
          onClick={closeSidebar}
        >
          Overview
        </NavLink>
        <NavLink
          to="/admin/events"
          end
          className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
          onClick={closeSidebar}
        >
          Manage Events
        </NavLink>
        <NavLink
          to="/admin/events/create"
          className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
          onClick={closeSidebar}
        >
          Create Event
        </NavLink>
        <NavLink
          to="/admin/participants"
          className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
          onClick={closeSidebar}
        >
          Participants
        </NavLink>
        <NavLink
          to="/admin/attendance"
          className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
          onClick={closeSidebar}
        >
          Attendance
        </NavLink>

        <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <button type="button" className="admin-nav-link" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

