import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Trophy, LogOut } from 'lucide-react';
import { AudioSettings } from './AudioSettings.jsx';
import { disconnectSocket } from '../services/socket.js';

export function Header({ session, onLogout }) {
  const navigate = useNavigate();

  function handleLogout() {
    disconnectSocket();
    onLogout?.();
    navigate('/');
  }

  return (
    <header className="site-header">
      {/* Top Announcement Strip (crickauction.in style) */}
      <div className="top-promo-strip">
        <span>84 ODI Legends · ⚡ Counter-Challenge &amp; 🔄 Card Swap</span>
        <Link to="/rules" className="top-promo-link">
          Rules →
        </Link>
      </div>

      <div className="container header-inner">
        <NavLink to="/" className="brand">
          <span className="brand-badge">
            <Trophy size={18} />
          </span>
          <span className="font-display">CRICKET BATTLE</span>
        </NavLink>

        {session?.displayName && (
          <nav className="nav-links nav-desktop-only">
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
              Home
            </NavLink>
            <NavLink to="/create" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Create
            </NavLink>
            <NavLink to="/join" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Join
            </NavLink>
            <NavLink to="/special-games" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Special Games
            </NavLink>
            <NavLink to="/rules" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Rules
            </NavLink>
          </nav>
        )}

        <div className="header-actions">
          {session?.displayName ? (
            <>
              <div className="guest-pill" title={`Active Guest: ${session.displayName}`}>
                <span className="guest-label">Guest: </span>
                <strong>{session.displayName}</strong>
              </div>
              <button
                type="button"
                className="btn btn-secondary header-logout-btn"
                onClick={handleLogout}
                title="Logout & Re-login as a new Guest"
              >
                <LogOut size={14} />
                <span className="logout-text">Logout</span>
              </button>
            </>
          ) : (
            <span className="badge badge-gold">Guest Login</span>
          )}
          <AudioSettings />
        </div>
      </div>

      {/* Clean single-row mobile nav bar (prevents cutting/wrapping on 360px-430px) */}
      {session?.displayName && (
        <nav className="mobile-subnav" aria-label="Mobile Navigation">
          <NavLink to="/" className={({ isActive }) => `mobile-subnav-link ${isActive ? 'active' : ''}`} end>
            Home
          </NavLink>
          <NavLink to="/create" className={({ isActive }) => `mobile-subnav-link ${isActive ? 'active' : ''}`}>
            Create
          </NavLink>
          <NavLink to="/join" className={({ isActive }) => `mobile-subnav-link ${isActive ? 'active' : ''}`}>
            Join
          </NavLink>
          <NavLink to="/special-games" className={({ isActive }) => `mobile-subnav-link ${isActive ? 'active' : ''}`}>
            Special
          </NavLink>
          <NavLink to="/rules" className={({ isActive }) => `mobile-subnav-link ${isActive ? 'active' : ''}`}>
            Rules
          </NavLink>
        </nav>
      )}
    </header>
  );
}
