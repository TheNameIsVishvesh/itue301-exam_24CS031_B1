import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function BrandMark() {
  return (
    <div className="brand-mark" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </svg>
    </div>
  );
}

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!token) {
    return null;
  }

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate('/');
  };

  const initials = (customer?.name || 'SP')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header className="mobile-header">
        <Link to="/my-parcels" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#fff', textDecoration: 'none' }}>
          <BrandMark />
          <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>SwiftParcel</span>
        </Link>
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? 'Close' : 'Menu'}
        </button>
      </header>

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div>
          <Link
            to={role === 'agent' ? '/agent' : '/my-parcels'}
            className="sidebar-brand"
            onClick={() => setMobileOpen(false)}
          >
            <BrandMark />
            <div>
              <div className="brand-title">SwiftParcel</div>
              <div className="brand-subtitle">Logistics Cloud</div>
            </div>
          </Link>

          <div className="nav-section-label">Workspace</div>
          <nav className="sidebar-nav">
            <NavLink
              to="/my-parcels"
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <span>My Parcels</span>
            </NavLink>

            <NavLink
              to="/book"
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <span>Book Parcel</span>
            </NavLink>

            {role === 'agent' && (
              <NavLink
                to="/agent"
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <span>Agent Panel</span>
              </NavLink>
            )}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-avatar">{initials}</div>
            <div className="user-meta">
              <div className="user-name">{customer?.name || 'User'}</div>
              <div className="user-role">{role}</div>
            </div>
          </div>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
