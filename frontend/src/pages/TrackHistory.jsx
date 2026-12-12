import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Flame,
  History,
  Lock,
  RefreshCw,
  Trash2,
  Utensils,
} from 'lucide-react';
import { FALLBACK_FOOD_SVG } from '../assets/brandAssets';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useTrack } from '../context/TrackContext';
import { calculateNutrientsForQuantity } from '../utils/foodHelpers';
import './TrackHistory.css';

export default function TrackHistory() {
  const { isAuthenticated } = useAuth();
  const {
    selectedDate,
    setSelectedDate,
    tracks,
    latestTrackRecord,
    loadingTracks,
    trackError,
    dailyTotals,
    goals,
    refreshTracks,
    removeFromTrack,
  } = useTrack();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [removingId, setRemovingId] = useState('');
  const [actionError, setActionError] = useState('');

  const progressPct = (val, goal) =>
    Math.min(100, Math.round((val / Math.max(1, goal)) * 100));

  const handleDeleteEntry = async (trackId) => {
    setRemovingId(trackId);
    setActionError('');
    try {
      await removeFromTrack(trackId);
    } catch (err) {
      setActionError(err.message || 'Failed to remove meal entry.');
    } finally {
      setRemovingId('');
    }
  };

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-workspace">
        <Navbar onToggleMobileNav={() => setSidebarOpen((p) => !p)} />

        <main className="track-main">
          <div className="track-header">
            <div>
              <h1 className="track-title">Food Track History</h1>
              <p className="track-subtitle">
                Review previously logged meals by date and monitor daily nutrient totals.
              </p>
            </div>

            {isAuthenticated && (
              <div className="track-date-picker">
                <Calendar size={16} className="date-icon" aria-hidden="true" />
                <label htmlFor="track-history-date" className="visually-hidden">
                  Select tracking date
                </label>
                <input
                  id="track-history-date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="track-date-input"
                />
                <button
                  type="button"
                  className="track-refresh-btn"
                  onClick={() => refreshTracks(selectedDate)}
                  aria-label="Refresh tracking history"
                >
                  <RefreshCw size={15} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {!isAuthenticated ? (
            <section className="track-auth-card">
              <Lock size={28} className="track-lock-icon" aria-hidden="true" />
              <h2>Sign in to view your track history</h2>
              <p>
                Your food consumption logs are saved securely per user in MongoDB. Sign
                in to view your nutrition history by date.
              </p>
              <div className="track-auth-actions">
                <Link to="/login" className="hero-primary-btn">
                  Sign In
                </Link>
                <Link to="/register" className="hero-secondary-btn">
                  Register
                </Link>
              </div>
            </section>
          ) : (
            <>
              <section className="track-kpi-grid" aria-label="Daily nutrition summary">
                <div className="track-kpi-card">
                  <span className="kpi-label">Calories Consumed</span>
                  <strong className="kpi-value kpi-accent">
                    {dailyTotals.calories} kcal
                  </strong>
                  <span className="kpi-sub">
                    {progressPct(dailyTotals.calories, goals.calories)}% of {goals.calories} kcal goal
                  </span>
                </div>
                <div className="track-kpi-card">
                  <span className="kpi-label">Protein</span>
                  <strong className="kpi-value">{dailyTotals.protein} g</strong>
                  <span className="kpi-sub">Goal: {goals.protein} g</span>
                </div>
                <div className="track-kpi-card">
                  <span className="kpi-label">Carbohydrates</span>
                  <strong className="kpi-value">{dailyTotals.carbs} g</strong>
                  <span className="kpi-sub">Goal: {goals.carbs} g</span>
                </div>
                <div className="track-kpi-card">
                  <span className="kpi-label">Fat &amp; Fiber</span>
                  <strong className="kpi-value">
                    {dailyTotals.fats}g / {dailyTotals.fiber}g
                  </strong>
                  <span className="kpi-sub">
                    {dailyTotals.entriesCount} logged {dailyTotals.entriesCount === 1 ? 'item' : 'items'}
                  </span>
                </div>
              </section>

              {latestTrackRecord && (
                <div className="track-sync-banner">
                  <span>
                    Database record synced (First recorded entry date: {latestTrackRecord.date})
                  </span>
                </div>
              )}

              {(trackError || actionError) && (
                <div className="home-error-banner" role="alert">
                  <span>{actionError || trackError}</span>
                  <button
                    type="button"
                    className="retry-btn"
                    onClick={() => {
                      setActionError('');
                      refreshTracks(selectedDate);
                    }}
                  >
                    Retry
                  </button>
                </div>
              )}

              {loadingTracks ? (
                <div className="track-loading-list" aria-busy="true">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="track-skeleton-row" />
                  ))}
                </div>
              ) : tracks.length === 0 ? (
                <section className="track-empty-card">
                  <div className="track-empty-icon">
                    <History size={30} aria-hidden="true" />
                  </div>
                  <h2>No food logs recorded for {selectedDate}</h2>
                  <p>
                    Pick another date above or browse foods to log your meals for today.
                  </p>
                  <Link to="/menu" className="hero-primary-btn">
                    <Utensils size={16} aria-hidden="true" />
                    <span>Explore Foods to Log</span>
                  </Link>
                </section>
              ) : (
                <ul className="track-history-list">
                  {tracks.map((entry) => {
                    const food = entry.foodId;
                    const qty = Number(entry.quantity) || 1;
                    const scaled = calculateNutrientsForQuantity(food, qty);
                    const timeStr = entry.createdAt
                      ? new Date(entry.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : entry.date;

                    return (
                      <li key={entry._id} className="track-history-card">
                        <img
                          src={food?.image || FALLBACK_FOOD_SVG}
                          alt={food?.name || 'Tracked dish'}
                          className="track-history-thumb"
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_FOOD_SVG;
                          }}
                        />

                        <div className="track-history-info">
                          <div className="track-history-top">
                            {food?._id ? (
                              <Link
                                to={`/food/${food._id}`}
                                state={{ food }}
                                className="track-history-name"
                              >
                                {food.name}
                              </Link>
                            ) : (
                              <span className="track-history-name">Food Item</span>
                            )}
                            <span className="track-history-badge">{food?.category || 'Logged'}</span>
                          </div>

                          <p className="track-history-meta">
                            Quantity: <strong>{qty}</strong> ({scaled.servingSize}{' '}
                            {scaled.servingUnit}) &bull; Date: {entry.date} ({timeStr})
                          </p>

                          <div className="track-history-macros">
                            <span className="macro-pill is-cal">
                              <Flame size={13} aria-hidden="true" /> {scaled.calories} kcal
                            </span>
                            <span className="macro-pill">Protein: {scaled.protein}g</span>
                            <span className="macro-pill">Carbs: {scaled.carbs}g</span>
                            <span className="macro-pill">Fat: {scaled.fats}g</span>
                            <span className="macro-pill">Fiber: {scaled.fiber}g</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="track-delete-btn"
                          onClick={() => handleDeleteEntry(entry._id)}
                          disabled={removingId === entry._id}
                          aria-label={`Remove ${food?.name || 'food item'} from track`}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                          <span>{removingId === entry._id ? 'Removing...' : 'Remove'}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}
        </main>

        <Footer />
      </div>
    </div>
  );
}
