import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from './Button';
import { CloseIcon, MenuIcon } from './Icons';
import Logo from './Logo';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setDropdownOpen(false);
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  const getInitials = (name = '') => {
    const parts = name.trim().split(/\s+/);
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'CC';
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Logo />

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          <NavLink to="/events" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Explore Events
          </NavLink>
          <NavLink to="/my-events" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            My Events
          </NavLink>
          <NavLink to="/passport" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Event Passport
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            About
          </NavLink>
        </nav>

        <div className="nav-actions">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Login
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </>
          ) : (
            <div className="profile-dropdown-wrap" ref={dropdownRef}>
              <button
                type="button"
                className="profile-trigger"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
              >
                <span className="avatar-circle">{getInitials(user?.name)}</span>
                <span>{user?.name?.split(' ')[0]}</span>
                <span aria-hidden="true" style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                  ▼
                </span>
              </button>

              {dropdownOpen && (
                <div className="profile-menu" role="menu">
                  <div className="profile-menu-header">
                    <div className="profile-menu-name">{user?.name}</div>
                    <div className="profile-menu-role">
                      {isAdmin ? 'Administrator' : `Student • ${user?.points || 0} pts`}
                    </div>
                  </div>

                  {isAdmin ? (
                    <Link
                      to="/admin"
                      className="profile-menu-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      Admin Dashboard
                    </Link>
                  ) : (
                    <Link
                      to="/dashboard"
                      className="profile-menu-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      Student Dashboard
                    </Link>
                  )}

                  <Link
                    to="/my-events"
                    className="profile-menu-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    My Events
                  </Link>
                  <Link
                    to="/saved-events"
                    className="profile-menu-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    Saved Events
                  </Link>
                  <Link
                    to="/passport"
                    className="profile-menu-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    Event Passport
                  </Link>
                  <Link
                    to="/profile"
                    className="profile-menu-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    My Profile
                  </Link>
                  <button
                    type="button"
                    className="profile-menu-item danger"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          <NavLink to="/" end className="nav-link" onClick={() => setMobileOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/events" className="nav-link" onClick={() => setMobileOpen(false)}>
            Explore Events
          </NavLink>
          <NavLink to="/my-events" className="nav-link" onClick={() => setMobileOpen(false)}>
            My Events
          </NavLink>
          <NavLink to="/passport" className="nav-link" onClick={() => setMobileOpen(false)}>
            Event Passport
          </NavLink>
          <NavLink to="/about" className="nav-link" onClick={() => setMobileOpen(false)}>
            About
          </NavLink>

          <div className="mobile-drawer-divider" />

          {!isAuthenticated ? (
            <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.25rem' }}>
              <Link
                to="/login"
                className="btn btn-outline btn-sm"
                style={{ flex: 1 }}
                onClick={() => setMobileOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
                onClick={() => setMobileOpen(false)}
              >
                Sign Up
              </Link>
            </div>
          ) : (
            <>
              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                className="nav-link"
                onClick={() => setMobileOpen(false)}
              >
                {isAdmin ? 'Admin Dashboard' : 'Student Dashboard'}
              </Link>
              <Link to="/saved-events" className="nav-link" onClick={() => setMobileOpen(false)}>
                Saved Events
              </Link>
              <Link to="/profile" className="nav-link" onClick={() => setMobileOpen(false)}>
                Profile ({user?.name})
              </Link>
              <Button variant="danger" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </>
          )}
        </div>
      )}
    </header>
  );
}

