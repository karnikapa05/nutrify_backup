import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { addNewFood, updateFood } from '../services/api';
import './AddFoodModal.css';

const INITIAL_FOOD = {
  name: '',
  category: '',
  image: '',
  servingSize: 100,
  servingUnit: 'g',
  calories: 250,
  protein: 15,
  carbs: 28,
  fats: 9,
  fiber: 4,
  sugar: 3,
  saturatedFat: 2,
  cholesterol: 25,
  sodium: 320,
  potassium: 280,
  vitaminC: 10,
  calcium: 60,
  iron: 2,
  foodType: 'Vegetarian',
};

function mapFoodToForm(food) {
  if (!food) return INITIAL_FOOD;
  return {
    name: food.name || '',
    category: food.category || '',
    image: food.image || '',
    servingSize: Number(food.servingSize) ?? 100,
    servingUnit: food.servingUnit || 'g',
    calories: Number(food.calories) ?? 0,
    protein: Number(food.protein) ?? 0,
    carbs: Number(food.carbs) ?? 0,
    fats: Number(food.fats) ?? 0,
    fiber: Number(food.fiber) ?? 0,
    sugar: Number(food.sugar) ?? 0,
    saturatedFat: Number(food.saturatedFat) ?? 0,
    cholesterol: Number(food.cholesterol) ?? 0,
    sodium: Number(food.sodium) ?? 0,
    potassium: Number(food.potassium) ?? 0,
    vitaminC: Number(food.vitaminC) ?? 0,
    calcium: Number(food.calcium) ?? 0,
    iron: Number(food.iron) ?? 0,
    foodType: food.foodType || 'Vegetarian',
  };
}

export default function AddFoodModal({ open, onClose, onCreated, initialFood = null }) {
  const dialogRef = useRef(null);
  const isEditing = Boolean(initialFood?._id);
  const [form, setForm] = useState(() => mapFoodToForm(initialFood));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(mapFoodToForm(initialFood));
    setError('');
  }, [initialFood, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : Number(value)) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        category: form.category.trim(),
        image: form.image.trim(),
        servingUnit: form.servingUnit.trim(),
        servingSize: Number(form.servingSize),
        calories: Number(form.calories),
        protein: Number(form.protein),
        carbs: Number(form.carbs),
        fats: Number(form.fats),
        fiber: Number(form.fiber),
        sugar: Number(form.sugar),
        saturatedFat: Number(form.saturatedFat),
        cholesterol: Number(form.cholesterol),
        sodium: Number(form.sodium),
        potassium: Number(form.potassium),
        vitaminC: Number(form.vitaminC),
        calcium: Number(form.calcium),
        iron: Number(form.iron),
      };

      if (isEditing) {
        await updateFood(initialFood._id, payload);
      } else {
        await addNewFood(payload);
      }

      setForm(INITIAL_FOOD);
      onCreated?.();
      onClose?.();
    } catch (err) {
      setError(err.message || `Failed to ${isEditing ? 'update' : 'create'} food item`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="add-food-dialog"
      aria-labelledby="add-food-heading"
      onCancel={(e) => {
        e.preventDefault();
        onClose?.();
      }}
    >
      <div className="add-food-header">
        <h2 id="add-food-heading">
          {isEditing ? `Edit "${initialFood.name}"` : 'Add New Food Item'}
        </h2>
        <button
          type="button"
          className="add-food-close"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {error && (
        <div className="add-food-error" role="alert">
          {error}
        </div>
      )}

      <form className="add-food-form" onSubmit={handleSubmit}>
        <div className="add-food-grid">
          <div className="modal-field">
            <label htmlFor="af-name">Food Name</label>
            <input
              id="af-name"
              name="name"
              required
              value={form.name}
              onChange={handleChange}
              placeholder="Grilled Chicken Bowl"
            />
          </div>

          <div className="modal-field">
            <label htmlFor="af-category">Category</label>
            <input
              id="af-category"
              name="category"
              required
              value={form.category}
              onChange={handleChange}
              placeholder="Bowls, Pizza, Burgers..."
            />
          </div>

          <div className="modal-field modal-span-2">
            <label htmlFor="af-image">Image URL</label>
            <input
              id="af-image"
              name="image"
              type="text"
              required
              value={form.image}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <div className="modal-field">
            <label htmlFor="af-type">Food Type</label>
            <select
              id="af-type"
              name="foodType"
              value={form.foodType}
              onChange={handleChange}
            >
              <option value="Vegetarian">Vegetarian</option>
              <option value="Non-Vegetarian">Non-Vegetarian</option>
            </select>
          </div>

          <div className="modal-field">
            <label htmlFor="af-servingSize">Serving Size</label>
            <input
              id="af-servingSize"
              name="servingSize"
              type="number"
              min="1"
              step="0.1"
              required
              value={form.servingSize}
              onChange={handleChange}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="af-servingUnit">Serving Unit</label>
            <input
              id="af-servingUnit"
              name="servingUnit"
              required
              value={form.servingUnit}
              onChange={handleChange}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="af-calories">Calories (kcal)</label>
            <input
              id="af-calories"
              name="calories"
              type="number"
              min="0"
              required
              value={form.calories}
              onChange={handleChange}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="af-protein">Protein (g)</label>
            <input
              id="af-protein"
              name="protein"
              type="number"
              min="0"
              step="0.1"
              required
              value={form.protein}
              onChange={handleChange}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="af-carbs">Carbs (g)</label>
            <input
              id="af-carbs"
              name="carbs"
              type="number"
              min="0"
              step="0.1"
              required
              value={form.carbs}
              onChange={handleChange}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="af-fats">Fats (g)</label>
            <input
              id="af-fats"
              name="fats"
              type="number"
              min="0"
              step="0.1"
              required
              value={form.fats}
              onChange={handleChange}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="af-fiber">Fiber (g)</label>
            <input
              id="af-fiber"
              name="fiber"
              type="number"
              min="0"
              step="0.1"
              required
              value={form.fiber}
              onChange={handleChange}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="af-sugar">Sugar (g)</label>
            <input
              id="af-sugar"
              name="sugar"
              type="number"
              min="0"
              step="0.1"
              required
              value={form.sugar}
              onChange={handleChange}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="af-saturatedFat">Saturated Fat (g)</label>
            <input
              id="af-saturatedFat"
              name="saturatedFat"
              type="number"
              min="0"
              step="0.1"
              required
              value={form.saturatedFat}
              onChange={handleChange}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="af-cholesterol">Cholesterol (mg)</label>
            <input
              id="af-cholesterol"
              name="cholesterol"
              type="number"
              min="0"
              step="0.1"
              required
              value={form.cholesterol}
              onChange={handleChange}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="af-sodium">Sodium (mg)</label>
            <input
              id="af-sodium"
              name="sodium"
              type="number"
              min="0"
              step="0.1"
              required
              value={form.sodium}
              onChange={handleChange}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="af-potassium">Potassium (mg)</label>
            <input
              id="af-potassium"
              name="potassium"
              type="number"
              min="0"
              step="0.1"
              required
              value={form.potassium}
              onChange={handleChange}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="af-vitaminC">Vitamin C (mg)</label>
            <input
              id="af-vitaminC"
              name="vitaminC"
              type="number"
              min="0"
              step="0.1"
              required
              value={form.vitaminC}
              onChange={handleChange}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="af-calcium">Calcium (mg)</label>
            <input
              id="af-calcium"
              name="calcium"
              type="number"
              min="0"
              step="0.1"
              required
              value={form.calcium}
              onChange={handleChange}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="af-iron">Iron (mg)</label>
            <input
              id="af-iron"
              name="iron"
              type="number"
              min="0"
              step="0.1"
              required
              value={form.iron}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="add-food-actions">
          <button type="button" className="modal-cancel-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="modal-submit-btn" disabled={submitting}>
            {submitting
              ? isEditing
                ? 'Saving...'
                : 'Adding...'
              : isEditing
                ? 'Save Changes'
                : 'Add Food Item'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
