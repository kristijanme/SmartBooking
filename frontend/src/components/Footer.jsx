import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="logo-icon">◈</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '18px' }}>
            Smart<em style={{ color: 'var(--terracotta)', fontStyle: 'italic' }}>Booking</em>
          </span>
          <p>Find your perfect stay in Macedonia and beyond.</p>
        </div>
        <div className="footer-copy">
          © {new Date().getFullYear()} SmartBooking. Built with .NET & React.
        </div>
      </div>
    </footer>
  );
}
