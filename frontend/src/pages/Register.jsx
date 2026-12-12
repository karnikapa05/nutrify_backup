import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { BrandMark } from '../assets/brandAssets';
import { useAuth } from '../context/AuthContext';
import './Register.css';

export default function Register() {
  const { register, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    age: '',
    email: '',
    password: '',
    height: '',
    weight: '',
    role: 'user',
  });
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
    if (name === 'name') {
      if (!value.trim() || value.trim().length < 3) {
        return 'Name must be at least 3 characters.';
      }
    }
    if (name === 'age') {
      const n = Number(value);
      if (!value || Number.isNaN(n) || n < 16) {
        return 'Age must be at least 16.';
      }
    }
    if (name === 'email') {
      if (!value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return 'Enter a valid email address.';
      }
    }
    if (name === 'password') {
      if (!value || value.length < 8) {
        return 'Password must be at least 8 characters.';
      }
    }
    if (name === 'height') {
      const n = Number(value);
      if (!value || Number.isNaN(n) || n <= 0) {
        return 'Height (cm) is required.';
      }
    }
    if (name === 'weight') {
      const n = Number(value);
      if (!value || Number.isNaN(n) || n <= 0) {
        return 'Weight (kg) is required.';
      }
    }
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (!value) return;
    const msg = validateField(name, value);
    setFieldErrors((prev) => ({ ...prev, [name]: msg }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    const orderedFields = ['name', 'email', 'password', 'age', 'height', 'weight'];
    orderedFields.forEach((key) => {
      const err = validateField(key, form[key]);
      if (err) nextErrors[key] = err;
    });

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      const firstKey = orderedFields.find((key) => nextErrors[key]);
      if (firstKey) {
        document.getElementById(`reg-${firstKey}`)?.focus();
      }
      return;
    }

    setSubmitting(true);
    setServerError('');

    try {
      const res = await register(form);
      navigate('/login', {
        state: {
          registeredMessage:
            res?.message || 'Account created! Please sign in with your credentials.',
        },
      });
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">
        <Link to="/" className="auth-brand-link">
          <BrandMark className="auth-brand-logo" />
          <span className="auth-brand-name">Nutrify</span>
        </Link>

        <div className="auth-heading-block">
          <h1>Create your account</h1>
          <p>Set up your profile to log daily meals and track calories &amp; macros.</p>
        </div>

        {serverError && (
          <div className="auth-alert is-error" role="alert">
            {serverError}
          </div>
        )}

        <form className="register-form" onSubmit={handleSubmit} noValidate>
          <div className="register-grid">
            <div className="auth-field register-span-2">
              <label htmlFor="reg-name">Full Name</label>
              <div className={`auth-input-wrap ${fieldErrors.name ? 'has-error' : ''}`}>
                <User size={17} className="auth-input-icon" aria-hidden="true" />
                <input
                  id="reg-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  minLength={3}
                  required
                  value={form.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={fieldErrors.name ? 'true' : undefined}
                  aria-describedby={fieldErrors.name ? 'reg-name-err' : undefined}
                  placeholder="Alex Johnson"
                />
              </div>
              {fieldErrors.name && (
                <span id="reg-name-err" className="auth-field-error">
                  {fieldErrors.name}
                </span>
              )}
            </div>

            <div className="auth-field register-span-2">
              <label htmlFor="reg-email">Email Address</label>
              <div className={`auth-input-wrap ${fieldErrors.email ? 'has-error' : ''}`}>
                <Mail size={17} className="auth-input-icon" aria-hidden="true" />
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={form.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={fieldErrors.email ? 'true' : undefined}
                  aria-describedby={fieldErrors.email ? 'reg-email-err' : undefined}
                  placeholder="alex@example.com"
                />
              </div>
              {fieldErrors.email && (
                <span id="reg-email-err" className="auth-field-error">
                  {fieldErrors.email}
                </span>
              )}
            </div>

            <div className="auth-field register-span-2">
              <label htmlFor="reg-password">Password (min 8 characters)</label>
              <div className={`auth-input-wrap ${fieldErrors.password ? 'has-error' : ''}`}>
                <Lock size={17} className="auth-input-icon" aria-hidden="true" />
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={form.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={fieldErrors.password ? 'true' : undefined}
                  aria-describedby={fieldErrors.password ? 'reg-password-err' : undefined}
                  placeholder="Create a strong password"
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
                <span id="reg-password-err" className="auth-field-error">
                  {fieldErrors.password}
                </span>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="reg-age">Age (16+)</label>
              <div className={`auth-input-wrap ${fieldErrors.age ? 'has-error' : ''}`}>
                <input
                  id="reg-age"
                  name="age"
                  type="number"
                  min={16}
                  required
                  value={form.age}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={fieldErrors.age ? 'true' : undefined}
                  aria-describedby={fieldErrors.age ? 'reg-age-err' : undefined}
                  placeholder="24"
                />
              </div>
              {fieldErrors.age && (
                <span id="reg-age-err" className="auth-field-error">
                  {fieldErrors.age}
                </span>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="reg-role">Account Role</label>
              <div className="auth-input-wrap">
                <select
                  id="reg-role"
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className="register-select"
                >
                  <option value="user">Customer (User)</option>
                  <option value="admin">Kitchen Admin</option>
                </select>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="reg-height">Height (cm)</label>
              <div className={`auth-input-wrap ${fieldErrors.height ? 'has-error' : ''}`}>
                <input
                  id="reg-height"
                  name="height"
                  type="number"
                  min={50}
                  required
                  value={form.height}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={fieldErrors.height ? 'true' : undefined}
                  aria-describedby={fieldErrors.height ? 'reg-height-err' : undefined}
                  placeholder="172"
                />
              </div>
              {fieldErrors.height && (
                <span id="reg-height-err" className="auth-field-error">
                  {fieldErrors.height}
                </span>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="reg-weight">Weight (kg)</label>
              <div className={`auth-input-wrap ${fieldErrors.weight ? 'has-error' : ''}`}>
                <input
                  id="reg-weight"
                  name="weight"
                  type="number"
                  min={20}
                  required
                  value={form.weight}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={fieldErrors.weight ? 'true' : undefined}
                  aria-describedby={fieldErrors.weight ? 'reg-weight-err' : undefined}
                  placeholder="68"
                />
              </div>
              {fieldErrors.weight && (
                <span id="reg-weight-err" className="auth-field-error">
                  {fieldErrors.weight}
                </span>
              )}
            </div>
          </div>

          <button type="submit" className="auth-submit-btn" disabled={submitting}>
            <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>

        <p className="auth-switch-copy">
          Already have an account?{' '}
          <Link to="/login" className="auth-switch-link">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
