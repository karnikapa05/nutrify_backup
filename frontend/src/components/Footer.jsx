import { Link } from 'react-router-dom';
import { BrandMark } from '../assets/brandAssets';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="app-footer">
      <div className="footer-inner">
        <div className="footer-brand-col">
          <Link to="/" className="footer-brand">
            <BrandMark className="footer-brand-icon" />
            <div>
              <span className="footer-brand-name">Nutrify</span>
              <p className="footer-brand-tagline">
                Smart daily nutrition, macro tracking, and meal logging.
              </p>
            </div>
          </Link>
        </div>

        <nav className="footer-links" aria-label="Footer navigation">
          <Link to="/" className="footer-link">
            Dashboard
          </Link>
          <Link to="/menu" className="footer-link">
            Food Explorer
          </Link>
          <Link to="/track" className="footer-link">
            Track History
          </Link>
        </nav>

        <div className="footer-meta">
          <p className="footer-note">
            All calorie and macro calculations reflect live MongoDB food records.
          </p>
          <p className="footer-copy">
            &copy; {new Date().getFullYear()} Nutrify. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
