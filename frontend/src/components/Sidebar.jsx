import { NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  History,
  LayoutDashboard,
  LogIn,
  LogOut,
  Shield,
  User,
  UserPlus,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { BrandMark } from '../assets/brandAssets';
import { useAuth } from '../context/AuthContext';
import { useTrack } from '../context/TrackContext';
import './Sidebar.css';

export default function Sidebar({ isOpen, onClose }) {
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const { dailyTotals } = useTrack();
  const navigate = useNavigate();

  const navItems = isAdmin
    ? [{ to: '/admin', label: 'Admin Dashboard', icon: Shield, end: true }]
    : [
        { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/menu', label: 'Food Explorer', icon: UtensilsCrossed },
        {
          to: '/track',
          label: 'Track History',
          icon: History,
          badge: dailyTotals.entriesCount,
        },
        ...(isAuthenticated
          ? [{ to: '/profile', label: 'Profile', icon: User }]
          : []),
      ];

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate('/login');
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`app-sidebar ${isOpen ? 'is-open' : ''}`}
        aria-label="Sidebar navigation"
      >
        <div className="sidebar-top">
          <NavLink
            to={isAdmin ? '/admin' : '/'}
            className="sidebar-brand"
            onClick={onClose}
          >
            <BrandMark className="sidebar-brand-icon" />
            <div className="sidebar-brand-copy">
              <span className="sidebar-brand-title">Nutrify</span>
              <span className="sidebar-brand-sub">
                {isAdmin ? 'Admin Console' : 'Nutrition Tracker'}
              </span>
            </div>
          </NavLink>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Primary">
          <ul className="sidebar-nav-list">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `sidebar-link ${isActive ? 'is-active' : ''}`
                    }
                  >
                    <span className="sidebar-link-icon">
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <span className="sidebar-link-label">{item.label}</span>
                    {item.badge > 0 && (
                      <span className="sidebar-link-badge">{item.badge}</span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>

          {isAuthenticated && !isAdmin && (
            <div className="sidebar-daily-chip">
              <Activity size={15} aria-hidden="true" />
              <span>Today: {dailyTotals.calories} kcal</span>
            </div>
          )}
        </nav>

        <div className="sidebar-footer">
          {isAuthenticated ? (
            <button
              type="button"
              className="sidebar-auth-action sidebar-logout-action"
              onClick={handleLogout}
            >
              <span className="sidebar-link-icon">
                <LogOut size={17} aria-hidden="true" />
              </span>
              <span>Sign Out</span>
            </button>
          ) : (
            <div className="sidebar-auth-stack">
              <NavLink
                to="/login"
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'is-active' : ''}`
                }
              >
                <span className="sidebar-link-icon">
                  <LogIn size={17} aria-hidden="true" />
                </span>
                <span className="sidebar-link-label">Sign In</span>
              </NavLink>
              <NavLink
                to="/register"
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'is-active' : ''}`
                }
              >
                <span className="sidebar-link-icon">
                  <UserPlus size={17} aria-hidden="true" />
                </span>
                <span className="sidebar-link-label">Register</span>
              </NavLink>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile golden bottom navigation */}
      <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `mobile-bottom-link ${isActive ? 'is-active' : ''}`
              }
              aria-label={item.label}
            >
              <span className="mobile-bottom-icon-wrap">
                <Icon size={20} aria-hidden="true" />
                {item.badge > 0 && (
                  <span className="mobile-bottom-badge">{item.badge}</span>
                )}
              </span>
              <span className="mobile-bottom-text">{item.label.split(' ')[0]}</span>
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}
