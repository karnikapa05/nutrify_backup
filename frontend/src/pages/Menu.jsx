import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpDown, Lock, RefreshCw } from 'lucide-react';
import AddFoodModal from '../components/AddFoodModal';
import Category from '../components/Category';
import FoodCard from '../components/FoodCard';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import NutritionSummaryPanel from '../components/NutritionSummaryPanel';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { getAllFoods, searchFoodsByName } from '../services/api';
import './Menu.css';

export default function Menu() {
  const { isAuthenticated, logout } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [addFoodOpen, setAddFoodOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedFoodType, setSelectedFoodType] = useState('All');
  const [sortBy, setSortBy] = useState('default');

  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const paramQ = searchParams.get('q') || '';
    if (paramQ !== searchQuery) {
      setSearchQuery(paramQ);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const fetchMenu = useCallback(
    async (query = '') => {
      if (!isAuthenticated) {
        setFoods([]);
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
          setError('Session expired. Please sign in again.');
        } else {
          setError(err.message || 'Could not load food database.');
        }
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated, logout]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMenu(searchQuery);
    }, searchQuery ? 260 : 0);
    return () => clearTimeout(timer);
  }, [searchQuery, fetchMenu]);

  const categories = useMemo(() => {
    const set = new Set();
    foods.forEach((f) => {
      if (f?.category) set.add(f.category);
    });
    return Array.from(set);
  }, [foods]);

  const displayedFoods = useMemo(() => {
    const filtered = foods.filter((food) => {
      const catMatch =
        selectedCategory === 'All' ||
        food.category?.toLowerCase() === selectedCategory.toLowerCase();
      const typeMatch =
        selectedFoodType === 'All' || food.foodType === selectedFoodType;
      return catMatch && typeMatch;
    });

    if (sortBy === 'calories-asc') {
      return [...filtered].sort((a, b) => (a.calories || 0) - (b.calories || 0));
    }
    if (sortBy === 'calories-desc') {
      return [...filtered].sort((a, b) => (b.calories || 0) - (a.calories || 0));
    }
    if (sortBy === 'protein-desc') {
      return [...filtered].sort((a, b) => (b.protein || 0) - (a.protein || 0));
    }
    if (sortBy === 'carbs-asc') {
      return [...filtered].sort((a, b) => (a.carbs || 0) - (b.carbs || 0));
    }
    return filtered;
  }, [foods, selectedCategory, selectedFoodType, sortBy]);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-workspace">
        <Navbar
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onToggleMobileNav={() => setSidebarOpen((p) => !p)}
          onOpenAddFood={() => setAddFoodOpen(true)}
        />

        <div className="menu-body-layout">
          <main className="menu-main-column">
            <div className="menu-header-bar">
              <div>
                <h1 className="menu-page-title">Food Explorer</h1>
                <p className="menu-page-subtitle">
                  Browse foods in your Nutrify database, compare macros, and log what you
                  ate.
                </p>
              </div>

              <div className="menu-sort-control">
                <ArrowUpDown size={15} className="sort-icon" aria-hidden="true" />
                <label htmlFor="menu-sort-select" className="visually-hidden">
                  Sort food items
                </label>
                <select
                  id="menu-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="menu-sort-select"
                >
                  <option value="default">Sort: All Foods</option>
                  <option value="protein-desc">Highest Protein</option>
                  <option value="calories-asc">Lowest Calories</option>
                  <option value="calories-desc">Highest Calories</option>
                  <option value="carbs-asc">Lowest Carbs</option>
                </select>
              </div>
            </div>

            {!isAuthenticated ? (
              <section className="menu-auth-card">
                <Lock size={28} className="menu-lock-icon" aria-hidden="true" />
                <h2>Sign in required to browse foods</h2>
                <p>
                  Your backend API protects `/api/foods/foods` with JWT authentication.
                  Please sign in to explore foods and log intake.
                </p>
                <div className="menu-auth-actions">
                  <Link to="/login" className="hero-primary-btn">
                    Sign In
                  </Link>
                  <Link to="/register" className="hero-secondary-btn">
                    Create Account
                  </Link>
                </div>
              </section>
            ) : (
              <>
                <Category
                  categories={categories}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  selectedFoodType={selectedFoodType}
                  onSelectFoodType={setSelectedFoodType}
                />

                {error && (
                  <div className="home-error-banner" role="alert">
                    <span>{error}</span>
                    <button
                      type="button"
                      className="retry-btn"
                      onClick={() => fetchMenu(searchQuery)}
                    >
                      <RefreshCw size={14} aria-hidden="true" /> Retry
                    </button>
                  </div>
                )}

                {loading ? (
                  <div className="food-skeleton-grid" aria-busy="true">
                    {[1, 2, 3, 4, 5, 6].map((idx) => (
                      <div key={idx} className="food-skeleton-card" />
                    ))}
                  </div>
                ) : displayedFoods.length === 0 ? (
                  <div className="home-empty-state">
                    <h2>No foods match your filter</h2>
                    <p>Adjust your search term, category, or dietary preference.</p>
                    <button
                      type="button"
                      className="hero-secondary-btn"
                      onClick={() => {
                        handleSearchChange('');
                        setSelectedCategory('All');
                        setSelectedFoodType('All');
                      }}
                    >
                      Show All Foods
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="menu-results-count">
                      Showing {displayedFoods.length}{' '}
                      {displayedFoods.length === 1 ? 'food' : 'foods'}
                    </p>
                    <div className="menu-food-grid">
                      {displayedFoods.map((food) => (
                        <FoodCard key={food._id} food={food} />
                      ))}
                    </div>
                  </>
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
        onCreated={() => fetchMenu(searchQuery)}
      />
    </div>
  );
}
