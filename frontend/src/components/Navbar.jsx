import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  History,
  LogIn,
  LogOut,
  Menu as MenuIcon,
  PlusCircle,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import { BrandMark } from '../assets/brandAssets';
import { useAuth } from '../context/AuthContext';
import { useTrack } from '../context/TrackContext';
import './Navbar.css';

export default function Navbar({
  searchQuery = '',
  onSearchChange,
  onToggleMobileNav,
  onOpenAddFood,
}) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { dailyTotals } = useTrack();
  const navigate = useNavigate();
  const [localQuery, setLocalQuery] = useState(searchQuery);

  const activeQuery = onSearchChange ? searchQuery : localQuery;

  const handleInputChange = (e) => {
    const val = e.target.value;
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setLocalQuery(val);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearchChange || isAdmin) return;
    const trimmed = localQuery.trim();
    navigate(trimmed ? `/menu?q=${encodeURIComponent(trimmed)}` : '/menu');
  };

  const handleClear = () => {
    if (onSearchChange) {
      onSearchChange('');
    } else {
      setLocalQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'NF';

  return (
    <header className="top-navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleMobileNav}
          aria-label="Open navigation menu"
        >
          <MenuIcon size={20} aria-hidden="true" />
        </button>

        <Link
          to={isAdmin ? '/admin' : '/'}
          className="navbar-mobile-brand"
          aria-label="Nutrify Home"
        >
          <BrandMark className="navbar-brand-mark" />
          <span className="navbar-brand-text">Nutrify</span>
        </Link>

        {(!isAdmin || onSearchChange) && (
          <search className="navbar-search-wrap">
            <form className="navbar-search-form" onSubmit={handleSearchSubmit} role="search">
              <Search size={18} className="navbar-search-icon" aria-hidden="true" />
              <label htmlFor="global-food-search" className="visually-hidden">
                {isAdmin ? 'Search admin records' : 'Search foods to track nutrition'}
              </label>
              <input
                id="global-food-search"
                type="search"
                className="navbar-search-input"
                placeholder={
                  isAdmin
                    ? 'Filter users or foods...'
                    : 'Search foods by name (e.g., Paneer, Oats, Chicken)...'
                }
                value={activeQuery}
                onChange={handleInputChange}
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
              />
              {activeQuery && (
                <button
                  type="button"
                  className="navbar-search-clear"
                  onClick={handleClear}
                  aria-label="Clear search"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              )}
            </form>
          </search>
        )}
      </div>

      <div className="navbar-actions">
        {isAdmin && onOpenAddFood && (
          <button
            type="button"
            className="navbar-icon-btn navbar-admin-btn"
            onClick={onOpenAddFood}
            aria-label="Add new food item"
          >
            <PlusCircle size={18} aria-hidden="true" />
            <span className="navbar-admin-label">Add Food</span>
          </button>
        )}

        {isAuthenticated && !isAdmin && (
          <>
            <Link
              to="/track"
              className="navbar-calorie-pill"
              aria-label={`Today's tracked calories: ${dailyTotals.calories} kcal`}
            >
              <Activity size={16} aria-hidden="true" />
              <span>{dailyTotals.calories} kcal</span>
            </Link>
            <Link
              to="/track"
              className="navbar-icon-btn"
              aria-label="Nutrition Track History"
            >
              <History size={18} aria-hidden="true" />
            </Link>
          </>
        )}

        {isAuthenticated ? (
          <div className="navbar-profile-group">
            <Link
              to={isAdmin ? '/admin' : '/profile'}
              className="navbar-user-chip"
              aria-label={isAdmin ? 'Admin dashboard' : 'View profile'}
            >
              <span className="navbar-avatar" aria-hidden="true">
                {initials}
              </span>
              <div className="navbar-user-meta">
                <span className="navbar-user-name">{user?.name}</span>
                <span className="navbar-user-role">
                  {user?.role === 'admin' ? 'Admin' : 'Tracker'}
                </span>
              </div>
            </Link>
            <button
              type="button"
              className="navbar-icon-btn navbar-logout-btn"
              onClick={handleLogout}
              aria-label="Sign out"
            >
              <LogOut size={17} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="navbar-auth-links">
            <Link to="/login" className="navbar-auth-btn navbar-auth-login">
              <LogIn size={16} aria-hidden="true" />
              <span>Sign In</span>
            </Link>
            <Link to="/register" className="navbar-auth-btn navbar-auth-register">
              <UserPlus size={16} aria-hidden="true" />
              <span>Join</span>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
