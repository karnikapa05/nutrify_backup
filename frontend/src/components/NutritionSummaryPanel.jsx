import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Edit3, Flame, History, Settings2 } from 'lucide-react';
import { FALLBACK_FOOD_SVG } from '../assets/brandAssets';
import { useAuth } from '../context/AuthContext';
import { useTrack } from '../context/TrackContext';
import { calculateNutrientsForQuantity } from '../utils/foodHelpers';
import './NutritionSummaryPanel.css';

export default function NutritionSummaryPanel() {
  const { isAuthenticated } = useAuth();
  const {
    selectedDate,
    tracks,
    dailyTotals,
    goals,
    updateGoals,
    loadingTracks,
  } = useTrack();

  const [editingGoals, setEditingGoals] = useState(false);
  const [goalDraft, setGoalDraft] = useState(goals);

  const calPct = Math.min(100, Math.round((dailyTotals.calories / goals.calories) * 100));
  const proteinPct = Math.min(100, Math.round((dailyTotals.protein / goals.protein) * 100));
  const carbsPct = Math.min(100, Math.round((dailyTotals.carbs / goals.carbs) * 100));
  const fatsPct = Math.min(100, Math.round((dailyTotals.fats / goals.fats) * 100));

  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (calPct / 100) * ringCircumference;

  const handleSaveGoals = (e) => {
    e.preventDefault();
    updateGoals(goalDraft);
    setEditingGoals(false);
  };

  return (
    <aside className="nutrition-panel" aria-label="Daily nutrition summary">
      <div className="nutrition-panel-header">
        <div>
          <span className="nutrition-panel-eyebrow">Daily Log • {selectedDate}</span>
          <h2 className="nutrition-panel-title">Nutrition Summary</h2>
        </div>

        {isAuthenticated && (
          <button
            type="button"
            className="nutrition-goal-toggle"
            onClick={() => {
              setGoalDraft(goals);
              setEditingGoals((prev) => !prev);
            }}
            aria-expanded={editingGoals}
            aria-label="Edit daily nutrition goals"
          >
            {editingGoals ? <Settings2 size={15} /> : <Edit3 size={15} />}
            <span>{editingGoals ? 'Close' : 'Goals'}</span>
          </button>
        )}
      </div>

      {!isAuthenticated ? (
        <div className="nutrition-panel-empty">
          <div className="nutrition-empty-icon">
            <Activity size={26} aria-hidden="true" />
          </div>
          <p className="nutrition-empty-title">Sign in to track daily intake</p>
          <p className="nutrition-empty-sub">
            Monitor calories, protein, carbs, fats, and daily goal progress synced with
            your Nutrify account.
          </p>
          <Link to="/login" className="nutrition-signin-btn">
            Sign In
          </Link>
        </div>
      ) : (
        <>
          {editingGoals && (
            <form className="goal-editor-form" onSubmit={handleSaveGoals}>
              <div className="goal-editor-grid">
                <label>
                  Calories
                  <input
                    type="number"
                    min={500}
                    value={goalDraft.calories}
                    onChange={(e) =>
                      setGoalDraft((p) => ({ ...p, calories: e.target.value }))
                    }
                  />
                </label>
                <label>
                  Protein (g)
                  <input
                    type="number"
                    min={10}
                    value={goalDraft.protein}
                    onChange={(e) =>
                      setGoalDraft((p) => ({ ...p, protein: e.target.value }))
                    }
                  />
                </label>
                <label>
                  Carbs (g)
                  <input
                    type="number"
                    min={20}
                    value={goalDraft.carbs}
                    onChange={(e) =>
                      setGoalDraft((p) => ({ ...p, carbs: e.target.value }))
                    }
                  />
                </label>
                <label>
                  Fat (g)
                  <input
                    type="number"
                    min={10}
                    value={goalDraft.fats}
                    onChange={(e) =>
                      setGoalDraft((p) => ({ ...p, fats: e.target.value }))
                    }
                  />
                </label>
              </div>
              <button type="submit" className="goal-save-btn">
                Save Targets
              </button>
            </form>
          )}

          {/* Calorie Ring */}
          <div className="calorie-ring-card">
            <svg className="calorie-ring-svg" viewBox="0 0 116 116" aria-hidden="true">
              <circle
                cx="58"
                cy="58"
                r={ringRadius}
                className="calorie-ring-track"
              />
              <circle
                cx="58"
                cy="58"
                r={ringRadius}
                className="calorie-ring-fill"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <div className="calorie-ring-center">
              <Flame size={15} className="ring-flame" aria-hidden="true" />
              <strong>{dailyTotals.calories}</strong>
              <span>/ {goals.calories} kcal</span>
            </div>
          </div>

          {/* Macro Progress Bars */}
          <div className="panel-macro-bars">
            <div className="panel-macro-row">
              <div className="panel-macro-labels">
                <span>Protein</span>
                <span>
                  {dailyTotals.protein}g / {goals.protein}g
                </span>
              </div>
              <div className="panel-progress-track">
                <div
                  className="panel-progress-fill is-protein"
                  style={{ width: `${proteinPct}%` }}
                />
              </div>
            </div>

            <div className="panel-macro-row">
              <div className="panel-macro-labels">
                <span>Carbs</span>
                <span>
                  {dailyTotals.carbs}g / {goals.carbs}g
                </span>
              </div>
              <div className="panel-progress-track">
                <div
                  className="panel-progress-fill is-carbs"
                  style={{ width: `${carbsPct}%` }}
                />
              </div>
            </div>

            <div className="panel-macro-row">
              <div className="panel-macro-labels">
                <span>Fat</span>
                <span>
                  {dailyTotals.fats}g / {goals.fats}g
                </span>
              </div>
              <div className="panel-progress-track">
                <div
                  className="panel-progress-fill is-fats"
                  style={{ width: `${fatsPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Today's Tracked Foods */}
          <div className="panel-today-header">
            <h3>Today&apos;s Meals ({tracks.length})</h3>
            <Link to="/track" className="panel-history-link">
              <History size={13} aria-hidden="true" />
              Full Log
            </Link>
          </div>

          {loadingTracks ? (
            <p className="panel-loading-copy">Syncing nutrition log...</p>
          ) : tracks.length === 0 ? (
            <p className="panel-empty-copy">
              No meals logged for {selectedDate} yet. Click &ldquo;Add to Track&rdquo; on
              any food item.
            </p>
          ) : (
            <ul className="panel-tracked-list">
              {tracks.slice(0, 5).map((entry) => {
                const food = entry.foodId;
                const qty = Number(entry.quantity) || 1;
                const scaled = calculateNutrientsForQuantity(food, qty);
                return (
                  <li key={entry._id} className="panel-tracked-item">
                    <img
                      src={food?.image || FALLBACK_FOOD_SVG}
                      alt={food?.name || 'Food'}
                      className="panel-tracked-thumb"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_FOOD_SVG;
                      }}
                    />
                    <div className="panel-tracked-info">
                      <span className="panel-tracked-name">
                        {food?.name || 'Tracked Meal'}
                      </span>
                      <span className="panel-tracked-meta">
                        Qty: {qty} &bull; {scaled.protein}g protein
                      </span>
                    </div>
                    <span className="panel-tracked-cal">{scaled.calories} kcal</span>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </aside>
  );
}
