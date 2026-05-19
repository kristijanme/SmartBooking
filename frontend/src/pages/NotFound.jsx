import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '100px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
      <div style={{ fontSize: '80px', fontFamily: 'var(--font-display)', color: 'var(--sand)' }}>404</div>
      <h1 style={{ fontSize: '28px', fontWeight: 400 }}>Page not found</h1>
      <p style={{ color: 'var(--muted)' }}>The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn btn-primary">Go home</Link>
    </div>
  );
}
