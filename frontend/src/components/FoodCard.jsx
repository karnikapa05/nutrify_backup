import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Flame, Plus, Sparkles } from 'lucide-react';
import { FALLBACK_FOOD_SVG } from '../assets/brandAssets';
import { useTrack } from '../context/TrackContext';
import './FoodCard.css';

export default function FoodCard({ food, badgeLabel = '' }) {
  const { addToTrack } = useTrack();
  const [logging, setLogging] = useState(false);
  const [logged, setLogged] = useState(false);
  const [logError, setLogError] = useState('');

  const isVeg = food?.foodType === 'Vegetarian';
  const detailState = { food };

  const handleQuickTrack = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (logging) return;

    setLogging(true);
    setLogError('');
    try {
      await addToTrack({ foodId: food._id, quantity: 1 });
      setLogged(true);
      setTimeout(() => setLogged(false), 1600);
    } catch (err) {
      setLogError(err.message || 'Could not log food');
      setTimeout(() => setLogError(''), 2500);
    } finally {
      setLogging(false);
    }
  };

  return (
    <article className="food-card">
      <Link
        to={`/food/${food._id}`}
        state={detailState}
        className="food-card-media-link"
        aria-label={`View nutrition details for ${food.name}`}
      >
        <div className="food-card-image-wrap">
          <img
            src={food.image || FALLBACK_FOOD_SVG}
            alt={food.name}
            className="food-card-image"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_FOOD_SVG;
            }}
          />
          <span
            className={`food-diet-badge ${isVeg ? 'is-veg' : 'is-nonveg'}`}
            title={food.foodType}
          >
            <span className="diet-dot" aria-hidden="true" />
            {isVeg ? 'Veg' : 'Non-Veg'}
          </span>

          {badgeLabel && (
            <span className="food-highlight-badge">
              <Sparkles size={11} aria-hidden="true" />
              {badgeLabel}
            </span>
          )}
        </div>
      </Link>

      <div className="food-card-body">
        <div className="food-card-meta-row">
          <span className="food-category-tag">{food.category}</span>
          <span className="food-serving-pill">
            {food.servingSize} {food.servingUnit}
          </span>
        </div>

        <Link to={`/food/${food._id}`} state={detailState} className="food-card-title-link">
          <h3 className="food-card-title">{food.name}</h3>
        </Link>

        <div className="food-card-macros-grid">
          <div className="macro-stat-cell">
            <span className="macro-stat-label">Calories</span>
            <strong className="macro-stat-value is-cal">
              <Flame size={12} aria-hidden="true" />
              {food.calories} kcal
            </strong>
          </div>
          <div className="macro-stat-cell">
            <span className="macro-stat-label">Protein</span>
            <strong className="macro-stat-value">{food.protein}g</strong>
          </div>
          <div className="macro-stat-cell">
            <span className="macro-stat-label">Carbs</span>
            <strong className="macro-stat-value">{food.carbs}g</strong>
          </div>
          <div className="macro-stat-cell">
            <span className="macro-stat-label">Fats</span>
            <strong className="macro-stat-value">{food.fats}g</strong>
          </div>
        </div>

        {logError && (
          <p className="food-card-err" role="alert">
            {logError}
          </p>
        )}

        <div className="food-card-footer">
          <Link to={`/food/${food._id}`} state={detailState} className="food-details-link">
            Log Custom Qty
          </Link>

          <button
            type="button"
            className={`food-track-btn ${logged ? 'is-logged' : ''}`}
            onClick={handleQuickTrack}
            disabled={logging}
            aria-label={`Add 1 serving of ${food.name} to track`}
          >
            {logged ? (
              <>
                <Check size={15} aria-hidden="true" />
                <span>Tracked</span>
              </>
            ) : (
              <>
                <Plus size={15} aria-hidden="true" />
                <span>{logging ? 'Saving...' : 'Add to Track'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
