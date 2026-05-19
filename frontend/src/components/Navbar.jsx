import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">SB</span>
          <span className="logo-text">Smart<em>Booking</em></span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
            {t('nav_discover')}
          </Link>
          {user && (
            <Link to="/my-reservations" className={`nav-link ${isActive('/my-reservations') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
              {t('nav_my_stays')}
            </Link>
          )}
          {user?.role === 'Admin' && (
            <Link to="/admin" className={`nav-link ${isActive('/admin') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
              {t('nav_admin')}
            </Link>
          )}
        </div>

        <div className="navbar-actions">
          <LanguageSwitcher />
          {user ? (
            <div className="user-menu">
              <span className="user-greeting">
                {t('nav_hi', { name: user.name.split(' ')[0] })}
                {user.role === 'Admin' && <span className="role-pill">Admin</span>}
              </span>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>{t('nav_sign_out')}</button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-ghost btn-sm">{t('nav_sign_in')}</Link>
              <Link to="/register" className="btn btn-primary btn-sm">{t('nav_join_free')}</Link>
            </div>
          )}
        </div>

        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu" aria-expanded={menuOpen}>
          <span /><span /><span />
        </button>
      </div>
    </nav>
  );
}
