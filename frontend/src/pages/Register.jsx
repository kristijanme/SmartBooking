import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import { useTranslation } from 'react-i18next';
import PasswordStrength, { isPasswordValid } from '../components/PasswordStrength';
import './Auth.css';

export default function Register() {
  const { register } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.password !== form.confirm) {
      setError(t('auth_passwords_no_match'));
      return;
    }

    if (!isPasswordValid(form.password)) {
      setError(t('auth_password_hint'));
      return;
    }

    try {
      setLoading(true);
      await register({ name: form.name, email: form.email, password: form.password });
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err, t('auth_reg_failed')));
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
          <h1>{t('auth_create_account')}</h1>
          <p>{t('auth_start_booking')}</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-error">{error}</div>}

          <div className="form-group">
            <label className="form-label">{t('auth_full_name')}</label>
            <input className="form-input" type="text" required minLength="2" autoComplete="name"
              placeholder="John Doe"
              value={form.name}
              onChange={event => setForm(current => ({ ...current, name: event.target.value }))}
            />
          </div>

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
            <input className="form-input" type="password" required autoComplete="new-password"
              placeholder={t('auth_password_hint')}
              value={form.password}
              onChange={event => setForm(current => ({ ...current, password: event.target.value }))}
            />
            <PasswordStrength password={form.password} />
          </div>

          <div className="form-group">
            <label className="form-label">{t('auth_confirm_password')}</label>
            <input className="form-input" type="password" required
              placeholder="Repeat your password"
              value={form.confirm}
              onChange={event => setForm(current => ({ ...current, confirm: event.target.value }))}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
            {loading ? <span className="spinner light" /> : null}
            {loading ? t('auth_creating') : t('auth_create_account')}
          </button>
        </form>

        <p className="auth-footer">
          {t('auth_already_have')} <Link to="/login">{t('auth_sign_in_link')}</Link>
        </p>
      </div>
    </div>
  );
}
