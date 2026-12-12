import {
  Apple,
  Coffee,
  Cookie,
  Flame,
  Leaf,
  Pizza,
  Salad,
  Sandwich,
  Soup,
  Utensils,
} from 'lucide-react';
import './Category.css';

function getCategoryIcon(name) {
  const lower = String(name || '').toLowerCase();
  if (lower === 'all') return Flame;
  if (lower.includes('pizza')) return Pizza;
  if (lower.includes('burger') || lower.includes('sandwich')) return Sandwich;
  if (lower.includes('salad') || lower.includes('veg')) return Salad;
  if (lower.includes('drink') || lower.includes('beverage') || lower.includes('coffee') || lower.includes('tea')) {
    return Coffee;
  }
  if (lower.includes('dessert') || lower.includes('sweet') || lower.includes('snack')) {
    return Cookie;
  }
  if (lower.includes('soup') || lower.includes('bowl')) return Soup;
  if (lower.includes('fruit')) return Apple;
  return Utensils;
}

export default function Category({
  categories = [],
  selectedCategory = 'All',
  onSelectCategory,
  selectedFoodType = 'All',
  onSelectFoodType,
}) {
  const allCategories = ['All', ...categories.filter((c) => c && c !== 'All')];

  return (
    <div className="category-bar" aria-label="Food category filters">
      <div className="category-chips-scroll">
        {allCategories.map((cat) => {
          const Icon = getCategoryIcon(cat);
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              className={`category-pill ${isActive ? 'is-active' : ''}`}
              aria-pressed={isActive}
              onClick={() => onSelectCategory?.(cat)}
            >
              <span className="category-pill-avatar" aria-hidden="true">
                <Icon size={16} />
              </span>
              <span className="category-pill-label">{cat}</span>
            </button>
          );
        })}
      </div>

      {onSelectFoodType && (
        <div className="food-type-filter" role="group" aria-label="Dietary filter">
          {['All', 'Vegetarian', 'Non-Vegetarian'].map((type) => {
            const active = selectedFoodType === type;
            return (
              <button
                key={type}
                type="button"
                className={`food-type-btn ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => onSelectFoodType(type)}
              >
                {type === 'Vegetarian' && (
                  <Leaf size={13} className="veg-icon" aria-hidden="true" />
                )}
                <span>{type === 'All' ? 'All Types' : type}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
