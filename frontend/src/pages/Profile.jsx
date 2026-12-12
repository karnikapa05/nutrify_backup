import { useEffect, useState } from 'react';
import { CheckCircle2, Mail, Save, Shield, User } from 'lucide-react';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import './Profile.css';

export default function Profile() {
  const { user, refreshProfile, updateProfile } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [form, setForm] = useState({
    name: user?.name || '',
    age: user?.age ?? '',
    height: user?.height ?? '',
    weight: user?.weight ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        age: user.age ?? '',
        height: user.height ?? '',
        weight: user.weight ?? '',
      });
    }
  }, [user]);

  const heightMeters = Number(form.height) > 0 ? Number(form.height) / 100 : 0;
  const bmi =
    heightMeters > 0 && Number(form.weight) > 0
      ? (Number(form.weight) / (heightMeters * heightMeters)).toFixed(1)
      : '—';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || form.name.trim().length < 3) {
      setErrorMsg('Name must be at least 3 characters.');
      return;
    }
    if (Number(form.age) < 16) {
      setErrorMsg('Age must be at least 16.');
      return;
    }
    if (Number(form.height) <= 0 || Number(form.weight) <= 0) {
      setErrorMsg('Height and weight must be positive numbers.');
      return;
    }

    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const res = await updateProfile(form);
      setStatusMsg(res?.message || 'Profile updated successfully.');
    } catch (err) {
      setErrorMsg(err.message || 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-workspace">
        <Navbar onToggleMobileNav={() => setSidebarOpen((p) => !p)} />

        <main className="profile-main">
          <div className="profile-header">
            <div>
              <h1 className="profile-title">My Nutrition Profile</h1>
              <p className="profile-subtitle">
                Manage your personal metrics stored in MongoDB.
              </p>
            </div>
          </div>

          <section className="profile-summary-grid" aria-label="Account overview">
            <div className="profile-summary-card">
              <span className="profile-summary-label">
                <Mail size={14} aria-hidden="true" /> Email
              </span>
              <strong className="profile-summary-val">{user?.email || '—'}</strong>
            </div>
            <div className="profile-summary-card">
              <span className="profile-summary-label">
                <Shield size={14} aria-hidden="true" /> Role
              </span>
              <strong className="profile-summary-val">
                {user?.role === 'admin' ? 'Admin' : 'Normal User'}
              </strong>
            </div>
            <div className="profile-summary-card">
              <span className="profile-summary-label">
                <User size={14} aria-hidden="true" /> Estimated BMI
              </span>
              <strong className="profile-summary-val is-accent">{bmi}</strong>
            </div>
          </section>

          <section className="profile-form-card" aria-labelledby="profile-form-heading">
            <h2 id="profile-form-heading" className="profile-form-heading">
              Personal Metrics
            </h2>

            {statusMsg && (
              <div className="auth-alert is-success" role="status">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>{statusMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="auth-alert is-error" role="alert">
                {errorMsg}
              </div>
            )}

            <form className="profile-form" onSubmit={handleSubmit}>
              <div className="profile-form-grid">
                <div className="profile-field profile-span-2">
                  <label htmlFor="prof-name">Full Name</label>
                  <input
                    id="prof-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    minLength={3}
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>

                <div className="profile-field">
                  <label htmlFor="prof-age">Age (16+)</label>
                  <input
                    id="prof-age"
                    name="age"
                    type="number"
                    min={16}
                    required
                    value={form.age}
                    onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
                  />
                </div>

                <div className="profile-field">
                  <label htmlFor="prof-height">Height (cm)</label>
                  <input
                    id="prof-height"
                    name="height"
                    type="number"
                    min={50}
                    required
                    value={form.height}
                    onChange={(e) => setForm((p) => ({ ...p, height: e.target.value }))}
                  />
                </div>

                <div className="profile-field">
                  <label htmlFor="prof-weight">Weight (kg)</label>
                  <input
                    id="prof-weight"
                    name="weight"
                    type="number"
                    min={20}
                    required
                    value={form.weight}
                    onChange={(e) => setForm((p) => ({ ...p, weight: e.target.value }))}
                  />
                </div>
              </div>

              <button type="submit" className="profile-save-btn" disabled={saving}>
                <Save size={16} aria-hidden="true" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </form>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}
