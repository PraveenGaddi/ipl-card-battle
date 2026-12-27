import { NavLink, useNavigate } from 'react-router-dom';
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
      <div className="container header-inner">
        <NavLink to="/" className="brand">
          <span className="brand-badge">
            <Trophy size={20} />
          </span>
          <span className="font-display">CRICKET CARD BATTLE</span>
        </NavLink>

        {session?.displayName && (
          <nav className="nav-links">
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
              Home
            </NavLink>
            <NavLink to="/create" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Create Room
            </NavLink>
            <NavLink to="/join" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Join Room
            </NavLink>
            <NavLink to="/rules" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              How to Play
            </NavLink>
          </nav>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {session?.displayName ? (
            <>
              <div className="guest-pill" title="Active Guest Session">
                Guest: <strong>{session.displayName}</strong>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                onClick={handleLogout}
                title="Logout & Re-login as a new Guest"
              >
                <LogOut size={14} />
                Logout
              </button>
            </>
          ) : (
            <span className="badge badge-gold">Guest Login Required</span>
          )}
          <AudioSettings />
        </div>
      </div>
    </header>
  );
}
