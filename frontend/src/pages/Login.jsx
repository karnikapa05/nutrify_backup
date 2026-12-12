import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { BrandMark } from '../assets/brandAssets';
import { useAuth } from '../context/AuthContext';
import './Login.css';

export default function Login() {
  const { login, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const successNotice = location.state?.registeredMessage || '';
  const redirectTarget = location.state?.from || '';

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(isAdmin ? '/admin' : '/', { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const validateField = (name, value) => {
    if (name === 'email') {
      if (!value.trim()) return 'Email address is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return 'Enter a valid email address.';
      }
    }
    if (name === 'password') {
      if (!value) return 'Password is required.';
      if (value.length < 8) return 'Password must be at least 8 characters.';
    }
    return '';
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (!value) return;
    const msg = validateField(name, value);
    setFieldErrors((prev) => ({ ...prev, [name]: msg }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const emailErr = validateField('email', email);
    const passErr = validateField('password', password);
    if (emailErr || passErr) {
      setFieldErrors({ email: emailErr, password: passErr });
      if (emailErr) {
        emailRef.current?.focus();
      } else if (passErr) {
        passwordRef.current?.focus();
      }
      return;
    }

    setSubmitting(true);
    setServerError('');

    try {
      const res = await login({ email: email.trim(), password });
      const loggedRole = res?.user?.role;
      if (loggedRole === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        const safeUserTarget =
          redirectTarget && redirectTarget !== '/admin' ? redirectTarget : '/';
        navigate(safeUserTarget, { replace: true });
      }
    } catch (err) {
      setServerError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-brand-link">
          <BrandMark className="auth-brand-logo" />
          <span className="auth-brand-name">Nutrify</span>
        </Link>

        <div className="auth-heading-block">
          <h1>Welcome back</h1>
          <p>Sign in to access your food database, macro dashboard, and nutrition track.</p>
        </div>

        {successNotice && (
          <div className="auth-alert is-success" role="status">
            {successNotice}
          </div>
        )}

        {serverError && (
          <div className="auth-alert is-error" role="alert">
            {serverError}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="login-email">Email Address</label>
            <div className={`auth-input-wrap ${fieldErrors.email ? 'has-error' : ''}`}>
              <Mail size={17} className="auth-input-icon" aria-hidden="true" />
              <input
                ref={emailRef}
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: '' }));
                  }
                }}
                onBlur={handleBlur}
                aria-invalid={fieldErrors.email ? 'true' : undefined}
                aria-describedby={fieldErrors.email ? 'login-email-err' : undefined}
                placeholder="you@example.com"
              />
            </div>
            {fieldErrors.email && (
              <span id="login-email-err" className="auth-field-error">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <div className={`auth-input-wrap ${fieldErrors.password ? 'has-error' : ''}`}>
              <Lock size={17} className="auth-input-icon" aria-hidden="true" />
              <input
                ref={passwordRef}
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                minLength={8}
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: '' }));
                  }
                }}
                onBlur={handleBlur}
                aria-invalid={fieldErrors.password ? 'true' : undefined}
                aria-describedby={fieldErrors.password ? 'login-password-err' : undefined}
                placeholder="Minimum 8 characters"
              />
              <button
                type="button"
                className="auth-eye-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff size={17} aria-hidden="true" />
                ) : (
                  <Eye size={17} aria-hidden="true" />
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <span id="login-password-err" className="auth-field-error">
                {fieldErrors.password}
              </span>
            )}
          </div>

          <button type="submit" className="auth-submit-btn" disabled={submitting}>
            <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>

        <p className="auth-switch-copy">
          New to Nutrify?{' '}
          <Link to="/register" className="auth-switch-link">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
