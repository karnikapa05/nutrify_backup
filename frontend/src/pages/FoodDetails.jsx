import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Flame,
  Minus,
  Plus,
} from 'lucide-react';
import { FALLBACK_FOOD_SVG } from '../assets/brandAssets';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useTrack } from '../context/TrackContext';
import { getAllFoods } from '../services/api';
import {
  calculateNutrientsForQuantity,
  toIsoDateInput,
} from '../utils/foodHelpers';
import './FoodDetails.css';

export default function FoodDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToTrack, selectedDate } = useTrack();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [food, setFood] = useState(location.state?.food || null);
  const [loading, setLoading] = useState(!location.state?.food);
  const [error, setError] = useState('');

  const [quantity, setQuantity] = useState(1);
  const [consumptionDate, setConsumptionDate] = useState(
    () => selectedDate || toIsoDateInput(new Date())
  );
  const [submitting, setSubmitting] = useState(false);
  const [trackSuccess, setTrackSuccess] = useState('');
  const [trackErr, setTrackErr] = useState('');

  useEffect(() => {
    if (food && food._id === id) {
      setLoading(false);
      return;
    }

    if (!isAuthenticated) {
      setLoading(false);
      setError('Please sign in to inspect full nutritional data and log intake.');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError('');

    getAllFoods()
      .then((all) => {
        if (cancelled) return;
        const found = all.find((item) => item._id === id);
        if (!found) {
          setError('Food item not found.');
        } else {
          setFood(found);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Unable to load food details.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, food, isAuthenticated]);

  const scaled = calculateNutrientsForQuantity(food, quantity);

  const handleQuantityChange = (e) => {
    const val = e.target.value;
    if (val === '') {
      setQuantity('');
      return;
    }
    const num = Number(val);
    if (!Number.isNaN(num) && num >= 0) {
      setQuantity(num);
    }
  };

  const adjustQuantity = (delta) => {
    const current = Number(quantity) || 0;
    const next = Math.max(0.25, Number((current + delta).toFixed(2)));
    setQuantity(next);
  };

  const handleAddToTrack = async (e) => {
    e.preventDefault();
    if (!food?._id) return;

    const numericQty = Number(quantity);
    if (Number.isNaN(numericQty) || numericQty <= 0) {
      setTrackErr('Please enter a consumed quantity greater than 0.');
      return;
    }

    setSubmitting(true);
    setTrackErr('');
    setTrackSuccess('');
    try {
      const res = await addToTrack({
        foodId: food._id,
        quantity: numericQty,
        date: consumptionDate,
      });
      setTrackSuccess(
        res?.message || `Added ${numericQty} serving(s) of ${food.name} to your track!`
      );
    } catch (err) {
      setTrackErr(err.message || 'Failed to save nutrition log.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-workspace">
        <Navbar onToggleMobileNav={() => setSidebarOpen((p) => !p)} />

        <main className="details-main">
          <div className="details-top-nav">
            <button
              type="button"
              className="details-back-btn"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={17} aria-hidden="true" />
              <span>Back</span>
            </button>
            <Link to="/menu" className="details-menu-link">
              All Foods
            </Link>
          </div>

          {loading ? (
            <div className="details-skeleton" aria-busy="true" />
          ) : error || !food ? (
            <div className="details-error-card" role="alert">
              <h2>Unable to load food item</h2>
              <p>{error || 'This food item is unavailable.'}</p>
              <div className="details-error-actions">
                {!isAuthenticated ? (
                  <Link to="/login" className="hero-primary-btn">
                    Sign In
                  </Link>
                ) : (
                  <Link to="/menu" className="hero-primary-btn">
                    Back to Food Explorer
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="details-card-layout">
              {/* Image + Calculated Primary Macros */}
              <div className="details-media-panel">
                <div className="details-image-frame">
                  <img
                    src={food.image || FALLBACK_FOOD_SVG}
                    alt={food.name}
                    className="details-hero-image"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_FOOD_SVG;
                    }}
                  />
                  <span
                    className={`details-diet-pill ${
                      food.foodType === 'Vegetarian' ? 'is-veg' : 'is-nonveg'
                    }`}
                  >
                    {food.foodType}
                  </span>
                </div>

                <div className="details-macro-highlights">
                  <div className="macro-highlight-box">
                    <span className="macro-box-label">Calculated Calories</span>
                    <strong className="macro-box-val">{scaled.calories} kcal</strong>
                  </div>
                  <div className="macro-highlight-box">
                    <span className="macro-box-label">Protein</span>
                    <strong className="macro-box-val">{scaled.protein} g</strong>
                  </div>
                  <div className="macro-highlight-box">
                    <span className="macro-box-label">Carbohydrates</span>
                    <strong className="macro-box-val">{scaled.carbs} g</strong>
                  </div>
                  <div className="macro-highlight-box">
                    <span className="macro-box-label">Fat</span>
                    <strong className="macro-box-val">{scaled.fats} g</strong>
                  </div>
                </div>
              </div>

              {/* Track Form & Complete Nutrients */}
              <div className="details-info-panel">
                <div className="details-badges-row">
                  <span className="details-category-chip">{food.category}</span>
                  <span className="details-serving-chip">
                    1 serving = {food.servingSize} {food.servingUnit}
                  </span>
                </div>

                <h1 className="details-title">{food.name}</h1>

                <p className="details-description">
                  Log the quantity you consumed and select the date. Nutritional totals
                  update automatically from the food&apos;s verified database profile.
                </p>

                {trackSuccess && (
                  <div className="details-alert is-success" role="status">
                    <CheckCircle2 size={17} aria-hidden="true" />
                    <span>{trackSuccess}</span>
                    <Link to="/track" className="details-alert-link">
                      View Track History
                    </Link>
                  </div>
                )}

                {trackErr && (
                  <div className="details-alert is-error" role="alert">
                    <span>{trackErr}</span>
                  </div>
                )}

                <form className="details-track-form" onSubmit={handleAddToTrack}>
                  <div className="track-inputs-row">
                    <div className="track-input-group">
                      <label htmlFor="track-qty-input">
                        Quantity Consumed ({scaled.servingSize} {scaled.servingUnit})
                      </label>
                      <div className="details-qty-control">
                        <button
                          type="button"
                          className="details-qty-btn"
                          onClick={() => adjustQuantity(-0.5)}
                          aria-label="Decrease quantity by 0.5"
                        >
                          <Minus size={15} aria-hidden="true" />
                        </button>
                        <input
                          id="track-qty-input"
                          type="number"
                          min="0.25"
                          step="0.25"
                          required
                          value={quantity}
                          onChange={handleQuantityChange}
                          className="details-qty-input"
                        />
                        <button
                          type="button"
                          className="details-qty-btn"
                          onClick={() => adjustQuantity(0.5)}
                          aria-label="Increase quantity by 0.5"
                        >
                          <Plus size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="track-input-group">
                      <label htmlFor="track-date-input">
                        <Calendar size={13} aria-hidden="true" /> Consumption Date
                      </label>
                      <input
                        id="track-date-input"
                        type="date"
                        required
                        value={consumptionDate}
                        onChange={(e) => setConsumptionDate(e.target.value)}
                        className="details-date-input"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="details-track-submit"
                    disabled={submitting}
                  >
                    {submitting
                      ? 'Saving to Track...'
                      : `Add to Track (${scaled.calories} kcal)`}
                  </button>
                </form>

                {/* Complete Nutrition Facts from MongoDB foodSchema */}
                <section
                  className="nutrition-facts-card"
                  aria-labelledby="nutrition-facts-title"
                >
                  <div className="nutrition-facts-header">
                    <h2 id="nutrition-facts-title">
                      <Flame size={17} className="flame-accent" aria-hidden="true" />
                      Complete Nutritional Information
                    </h2>
                    <span>
                      For {scaled.servingSize} {scaled.servingUnit}
                    </span>
                  </div>

                  <dl className="nutrition-grid">
                    <div className="nutrition-row">
                      <dt>Calories</dt>
                      <dd>{scaled.calories} kcal</dd>
                    </div>
                    <div className="nutrition-row">
                      <dt>Protein</dt>
                      <dd>{scaled.protein} g</dd>
                    </div>
                    <div className="nutrition-row">
                      <dt>Carbohydrates</dt>
                      <dd>{scaled.carbs} g</dd>
                    </div>
                    <div className="nutrition-row">
                      <dt>Total Fat</dt>
                      <dd>{scaled.fats} g</dd>
                    </div>
                    <div className="nutrition-row">
                      <dt>Fiber</dt>
                      <dd>{scaled.fiber} g</dd>
                    </div>
                    <div className="nutrition-row">
                      <dt>Sugar</dt>
                      <dd>{scaled.sugar} g</dd>
                    </div>
                    <div className="nutrition-row">
                      <dt>Saturated Fat</dt>
                      <dd>{scaled.saturatedFat} g</dd>
                    </div>
                    <div className="nutrition-row">
                      <dt>Cholesterol</dt>
                      <dd>{scaled.cholesterol} mg</dd>
                    </div>
                    <div className="nutrition-row">
                      <dt>Sodium</dt>
                      <dd>{scaled.sodium} mg</dd>
                    </div>
                    <div className="nutrition-row">
                      <dt>Potassium</dt>
                      <dd>{scaled.potassium} mg</dd>
                    </div>
                    <div className="nutrition-row">
                      <dt>Vitamin C</dt>
                      <dd>{scaled.vitaminC} mg</dd>
                    </div>
                    <div className="nutrition-row">
                      <dt>Calcium</dt>
                      <dd>{scaled.calcium} mg</dd>
                    </div>
                    <div className="nutrition-row">
                      <dt>Iron</dt>
                      <dd>{scaled.iron} mg</dd>
                    </div>
                  </dl>
                </section>
              </div>
            </div>
          )}
        </main>

        <Footer />
      </div>
    </div>
  );
}
