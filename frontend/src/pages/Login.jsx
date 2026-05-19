import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import { useTranslation } from 'react-i18next';
import './Auth.css';

export default function Login() {
  const { login } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      setLoading(true);
      await login(form);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, t('auth_login_failed')));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-header">
          <Link to="/" className="auth-logo">
            <span className="auth-logo-mark">SB</span>
            <span style={{ fontFamily: 'var(--font-display)' }}>SmartBooking</span>
          </Link>
          <h1>{t('auth_welcome_back')}</h1>
          <p>{t('auth_sign_in_manage')}</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-error">{error}</div>}

          <div className="form-group">
            <label className="form-label">{t('auth_email')}</label>
            <input className="form-input" type="email" required autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={event => setForm(current => ({ ...current, email: event.target.value }))}
            />
          </div>

          <div className="form-group">
            <label className="form-label">{t('auth_password')}</label>
            <input className="form-input" type="password" required minLength="8" autoComplete="current-password"
              placeholder="Your password"
              value={form.password}
              onChange={event => setForm(current => ({ ...current, password: event.target.value }))}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
            {loading ? <span className="spinner light" /> : null}
            {loading ? t('auth_signing_in') : t('nav_sign_in')}
          </button>
        </form>

        <p className="auth-footer">
          {t('auth_no_account')} <Link to="/register">{t('auth_create_one')}</Link>
        </p>
      </div>
    </div>
  );
}
