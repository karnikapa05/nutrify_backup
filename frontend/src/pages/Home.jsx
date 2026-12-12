import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Calendar,
  Flame,
  History,
  Lock,
  RefreshCw,
  Utensils,
} from 'lucide-react';
import { FALLBACK_FOOD_SVG } from '../assets/brandAssets';
import AddFoodModal from '../components/AddFoodModal';
import Category from '../components/Category';
import FoodCard from '../components/FoodCard';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import NutritionSummaryPanel from '../components/NutritionSummaryPanel';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useTrack } from '../context/TrackContext';
import { getAllFoods, searchFoodsByName } from '../services/api';
import {
  calculateNutrientsForQuantity,
  getTimeGreeting,
} from '../utils/foodHelpers';
import './Home.css';

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const {
    selectedDate,
    setSelectedDate,
    tracks,
    loadingTracks,
    dailyTotals,
    goals,
  } = useTrack();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [addFoodOpen, setAddFoodOpen] = useState(false);

  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedFoodType, setSelectedFoodType] = useState('All');

  const fetchFoods = useCallback(
    async (query = '') => {
      if (!isAuthenticated) {
        setFoods([]);
        setError('');
        return;
      }

      setLoading(true);
      setError('');
      try {
        const trimmed = query.trim();
        const data = trimmed
          ? await searchFoodsByName(trimmed)
          : await getAllFoods();
        setFoods(data);
      } catch (err) {
        if (err.status === 401) {
          logout();
          setError('Your session expired. Please sign in again.');
        } else {
          setError(
            err.message || 'Unable to connect to the Nutrify backend on port 3000.'
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated, logout]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFoods(searchQuery);
    }, searchQuery ? 280 : 0);
    return () => clearTimeout(timer);
  }, [searchQuery, fetchFoods]);

  const categories = useMemo(() => {
    const set = new Set();
    foods.forEach((f) => {
      if (f?.category) set.add(f.category);
    });
    return Array.from(set);
  }, [foods]);

  const filteredFoods = useMemo(() => {
    return foods.filter((food) => {
      const catMatch =
        selectedCategory === 'All' ||
        food.category?.toLowerCase() === selectedCategory.toLowerCase();
      const typeMatch =
        selectedFoodType === 'All' || food.foodType === selectedFoodType;
      return catMatch && typeMatch;
    });
  }, [foods, selectedCategory, selectedFoodType]);

  const macroBreakdown = useMemo(() => {
    const pCals = dailyTotals.protein * 4;
    const cCals = dailyTotals.carbs * 4;
    const fCals = dailyTotals.fats * 9;
    const total = pCals + cCals + fCals;
    if (total <= 0) {
      return { proteinPct: 0, carbsPct: 0, fatsPct: 0 };
    }
    return {
      proteinPct: Math.round((pCals / total) * 100),
      carbsPct: Math.round((cCals / total) * 100),
      fatsPct: Math.max(0, 100 - Math.round((pCals / total) * 100) - Math.round((cCals / total) * 100)),
    };
  }, [dailyTotals]);

  const progressPct = (val, goal) => Math.min(100, Math.round((val / Math.max(1, goal)) * 100));

  const greeting = getTimeGreeting();

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-workspace">
        <Navbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onToggleMobileNav={() => setSidebarOpen((prev) => !prev)}
          onOpenAddFood={() => setAddFoodOpen(true)}
        />

        <div className="home-body-layout">
          <main id="main-content" className="home-main-column" tabIndex={-1}>
            {/* Greeting & Date Selector */}
            <section className="hero-greeting" aria-labelledby="home-hero-heading">
              <div className="hero-copy">
                <p className="hero-eyebrow">
                  {greeting}
                  {user?.name ? `, ${user.name}` : ''}!
                </p>
                <h1 id="home-hero-heading" className="hero-title">
                  Daily Nutrition Dashboard
                </h1>
                <p className="hero-subtitle">
                  Track every meal you eat, monitor calories and macronutrients in real
                  time, and stay aligned with your daily health goals.
                </p>
                <div className="hero-cta-row">
                  <Link to="/menu" className="hero-primary-btn">
                    <span>Browse &amp; Log Foods</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <Link to="/track" className="hero-secondary-btn">
                    <History size={15} aria-hidden="true" />
                    <span>Track History</span>
                  </Link>
                </div>
              </div>

              {isAuthenticated && (
                <div className="hero-date-card">
                  <label htmlFor="dashboard-date-input" className="hero-date-label">
                    <Calendar size={14} aria-hidden="true" />
                    Tracking Date
                  </label>
                  <input
                    id="dashboard-date-input"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="hero-date-input"
                  />
                  <span className="hero-date-meta">
                    {tracks.length} {tracks.length === 1 ? 'meal' : 'meals'} logged
                  </span>
                </div>
              )}
            </section>

            {!isAuthenticated ? (
              <section className="auth-gate-card" aria-label="Sign in required">
                <div className="auth-gate-icon">
                  <Lock size={26} aria-hidden="true" />
                </div>
                <div className="auth-gate-copy">
                  <h2>Sign in to start tracking your nutrition</h2>
                  <p>
                    Nutrify protects all food database and meal tracking endpoints with
                    JWT authentication. Sign in or register to log your meals and view
                    your daily nutrition dashboard.
                  </p>
                </div>
                <div className="auth-gate-actions">
                  <Link to="/login" className="hero-primary-btn">
                    Sign In Now
                  </Link>
                  <Link to="/register" className="hero-secondary-btn">
                    Create Account
                  </Link>
                </div>
              </section>
            ) : (
              <>
                {/* 4 KPI Nutrition Cards */}
                <section className="dashboard-kpi-grid" aria-label="Daily nutrition totals">
                  <article className="kpi-card">
                    <div className="kpi-card-top">
                      <span className="kpi-card-label">Total Calories</span>
                      <span className="kpi-card-pct">
                        {progressPct(dailyTotals.calories, goals.calories)}%
                      </span>
                    </div>
                    <strong className="kpi-card-val is-calories">
                      {dailyTotals.calories} <span>/ {goals.calories} kcal</span>
                    </strong>
                    <div className="kpi-bar-track">
                      <div
                        className="kpi-bar-fill is-calories"
                        style={{
                          width: `${progressPct(dailyTotals.calories, goals.calories)}%`,
                        }}
                      />
                    </div>
                  </article>

                  <article className="kpi-card">
                    <div className="kpi-card-top">
                      <span className="kpi-card-label">Total Protein</span>
                      <span className="kpi-card-pct">
                        {progressPct(dailyTotals.protein, goals.protein)}%
                      </span>
                    </div>
                    <strong className="kpi-card-val">
                      {dailyTotals.protein}g <span>/ {goals.protein}g</span>
                    </strong>
                    <div className="kpi-bar-track">
                      <div
                        className="kpi-bar-fill is-protein"
                        style={{
                          width: `${progressPct(dailyTotals.protein, goals.protein)}%`,
                        }}
                      />
                    </div>
                  </article>

                  <article className="kpi-card">
                    <div className="kpi-card-top">
                      <span className="kpi-card-label">Total Carbs</span>
                      <span className="kpi-card-pct">
                        {progressPct(dailyTotals.carbs, goals.carbs)}%
                      </span>
                    </div>
                    <strong className="kpi-card-val">
                      {dailyTotals.carbs}g <span>/ {goals.carbs}g</span>
                    </strong>
                    <div className="kpi-bar-track">
                      <div
                        className="kpi-bar-fill is-carbs"
                        style={{
                          width: `${progressPct(dailyTotals.carbs, goals.carbs)}%`,
                        }}
                      />
                    </div>
                  </article>

                  <article className="kpi-card">
                    <div className="kpi-card-top">
                      <span className="kpi-card-label">Total Fat</span>
                      <span className="kpi-card-pct">
                        {progressPct(dailyTotals.fats, goals.fats)}%
                      </span>
                    </div>
                    <strong className="kpi-card-val">
                      {dailyTotals.fats}g <span>/ {goals.fats}g</span>
                    </strong>
                    <div className="kpi-bar-track">
                      <div
                        className="kpi-bar-fill is-fats"
                        style={{
                          width: `${progressPct(dailyTotals.fats, goals.fats)}%`,
                        }}
                      />
                    </div>
                  </article>
                </section>

                {/* Macro Distribution Chart + Today's Tracked Foods */}
                <section className="dashboard-analytics-grid" aria-label="Daily progress and meals">
                  <div className="macro-chart-card">
                    <div className="section-title-group">
                      <span className="section-icon-badge">
                        <Activity size={16} aria-hidden="true" />
                      </span>
                      <div>
                        <h2 className="section-title">Macronutrient Split</h2>
                        <p className="section-subtitle">
                          Caloric contribution &amp; fiber intake ({dailyTotals.fiber}g /{' '}
                          {goals.fiber}g fiber)
                        </p>
                      </div>
                    </div>

                    <div className="macro-split-bar" role="img" aria-label="Macronutrient ratio bar">
                      <div
                        className="split-segment is-protein"
                        style={{ width: `${macroBreakdown.proteinPct || 33}%` }}
                      />
                      <div
                        className="split-segment is-carbs"
                        style={{ width: `${macroBreakdown.carbsPct || 34}%` }}
                      />
                      <div
                        className="split-segment is-fats"
                        style={{ width: `${macroBreakdown.fatsPct || 33}%` }}
                      />
                    </div>

                    <ul className="macro-legend-list">
                      <li>
                        <span className="legend-dot is-protein" />
                        <span>Protein</span>
                        <strong>{macroBreakdown.proteinPct}%</strong>
                      </li>
                      <li>
                        <span className="legend-dot is-carbs" />
                        <span>Carbs</span>
                        <strong>{macroBreakdown.carbsPct}%</strong>
                      </li>
                      <li>
                        <span className="legend-dot is-fats" />
                        <span>Fat</span>
                        <strong>{macroBreakdown.fatsPct}%</strong>
                      </li>
                    </ul>
                  </div>

                  <div className="today-log-card">
                    <div className="section-header">
                      <div>
                        <h2 className="section-title">Today&apos;s Food Tracking</h2>
                        <p className="section-subtitle">
                          Logged for {selectedDate}
                        </p>
                      </div>
                      <Link to="/track" className="section-view-all">
                        View All History
                      </Link>
                    </div>

                    {loadingTracks ? (
                      <p className="today-log-muted">Loading tracked meals...</p>
                    ) : tracks.length === 0 ? (
                      <p className="today-log-muted">
                        No foods tracked for {selectedDate} yet. Choose a food below and
                        click &ldquo;Add to Track&rdquo;.
                      </p>
                    ) : (
                      <ul className="today-log-list">
                        {tracks.slice(0, 4).map((entry) => {
                          const food = entry.foodId;
                          const qty = Number(entry.quantity) || 1;
                          const scaled = calculateNutrientsForQuantity(food, qty);
                          return (
                            <li key={entry._id} className="today-log-row">
                              <img
                                src={food?.image || FALLBACK_FOOD_SVG}
                                alt={food?.name || 'Food'}
                                className="today-log-thumb"
                                onError={(e) => {
                                  e.currentTarget.src = FALLBACK_FOOD_SVG;
                                }}
                              />
                              <div className="today-log-info">
                                <Link
                                  to={food?._id ? `/food/${food._id}` : '/track'}
                                  state={food ? { food } : undefined}
                                  className="today-log-name"
                                >
                                  {food?.name || 'Food Entry'}
                                </Link>
                                <span className="today-log-meta">
                                  Qty: {qty} {food?.servingUnit ? `× ${food.servingSize}${food.servingUnit}` : 'servings'} &bull; P: {scaled.protein}g &bull; C: {scaled.carbs}g &bull; F: {scaled.fats}g
                                </span>
                              </div>
                              <span className="today-log-cal">
                                {scaled.calories} kcal
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </section>

                {/* Category Filter */}
                <section className="home-section" aria-label="Food category filters">
                  <Category
                    categories={categories}
                    selectedCategory={selectedCategory}
                    onSelectCategory={setSelectedCategory}
                    selectedFoodType={selectedFoodType}
                    onSelectFoodType={setSelectedFoodType}
                  />
                </section>

                {/* Error & Loading States */}
                {error && (
                  <div className="home-error-banner" role="alert">
                    <span>{error}</span>
                    <button
                      type="button"
                      className="retry-btn"
                      onClick={() => fetchFoods(searchQuery)}
                    >
                      <RefreshCw size={14} aria-hidden="true" />
                      Retry
                    </button>
                  </div>
                )}

                {loading && (
                  <div className="food-skeleton-grid" aria-busy="true" aria-label="Loading food database">
                    {[1, 2, 3, 4, 5, 6].map((idx) => (
                      <div key={idx} className="food-skeleton-card" />
                    ))}
                  </div>
                )}

                {!loading && !error && filteredFoods.length === 0 && (
                  <div className="home-empty-state">
                    <h2>No matching foods found</h2>
                    <p>
                      Try clearing your search query or switching back to all categories.
                    </p>
                    <button
                      type="button"
                      className="hero-secondary-btn"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('All');
                        setSelectedFoodType('All');
                      }}
                    >
                      Reset Filters
                    </button>
                  </div>
                )}

                {!loading && !error && filteredFoods.length > 0 && (
                  <section className="home-section" aria-labelledby="foods-browse-heading">
                    <div className="section-header">
                      <div className="section-title-group">
                        <span className="section-icon-badge">
                          <Utensils size={16} aria-hidden="true" />
                        </span>
                        <div>
                          <h2 id="foods-browse-heading" className="section-title">
                            Available Foods to Track
                          </h2>
                          <p className="section-subtitle">
                            Click &ldquo;Add to Track&rdquo; for 1 serving or &ldquo;Log
                            Custom Qty&rdquo; to enter exact portions and date
                          </p>
                        </div>
                      </div>
                      <Link to="/menu" className="section-view-all">
                        Explore All ({filteredFoods.length})
                      </Link>
                    </div>

                    <div className="food-cards-grid">
                      {filteredFoods.slice(0, 6).map((food) => (
                        <FoodCard
                          key={food._id}
                          food={food}
                          badgeLabel={
                            food.protein >= 20 ? 'High Protein' : undefined
                          }
                        />
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </main>

          <NutritionSummaryPanel />
        </div>

        <Footer />
      </div>

      <AddFoodModal
        open={addFoodOpen}
        onClose={() => setAddFoodOpen(false)}
        onCreated={() => fetchFoods(searchQuery)}
      />
    </div>
  );
}
