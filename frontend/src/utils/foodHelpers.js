/**
 * Safely decode JWT payload (base64url) without external libraries.
 */
export function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const jsonPayload = decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

/**
 * Format Date or YYYY-MM-DD into backend TrackDate string format: D/M/YYYY
 * Matches trackControllers.js: date.getDate() + "/" + (date.getMonth()+1) + "/" + date.getFullYear()
 */
export function formatBackendTrackDate(dateInput = new Date()) {
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    const [y, m, d] = dateInput.split('-').map(Number);
    return `${d}/${m}/${y}`;
  }
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}

/**
 * Format a Date object into YYYY-MM-DD for <input type="date"> and GET /api/tracks/mytrack/:id/:date
 */
export function toIsoDateInput(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Derive greeting label based on time of day.
 */
export function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

/**
 * Calculate scaled nutritional values from actual MongoDB foodSchema fields and consumed quantity.
 */
export function calculateNutrientsForQuantity(food, quantity = 1) {
  const qty = Math.max(0, Number(quantity) || 0);
  const scale = (val) => Number(((Number(val) || 0) * qty).toFixed(1));

  return {
    servingSize: scale(food?.servingSize),
    servingUnit: food?.servingUnit || 'g',
    calories: Math.round((Number(food?.calories) || 0) * qty),
    protein: scale(food?.protein),
    carbs: scale(food?.carbs),
    fats: scale(food?.fats),
    fiber: scale(food?.fiber),
    sugar: scale(food?.sugar),
    saturatedFat: scale(food?.saturatedFat),
    cholesterol: scale(food?.cholesterol),
    sodium: scale(food?.sodium),
    potassium: scale(food?.potassium),
    vitaminC: scale(food?.vitaminC),
    calcium: scale(food?.calcium),
    iron: scale(food?.iron),
  };
}

/**
 * Sum nutritional totals across an array of populated track records.
 */
export function sumTrackedNutrition(tracks = []) {
  return tracks.reduce(
    (acc, entry) => {
      const food = entry?.foodId;
      if (!food || typeof food !== 'object') return acc;
      const qty = Number(entry.quantity) || 0;
      const scaled = calculateNutrientsForQuantity(food, qty);

      return {
        entriesCount: acc.entriesCount + 1,
        totalServings: Number((acc.totalServings + qty).toFixed(2)),
        calories: acc.calories + scaled.calories,
        protein: Number((acc.protein + scaled.protein).toFixed(1)),
        carbs: Number((acc.carbs + scaled.carbs).toFixed(1)),
        fats: Number((acc.fats + scaled.fats).toFixed(1)),
        fiber: Number((acc.fiber + scaled.fiber).toFixed(1)),
        sugar: Number((acc.sugar + scaled.sugar).toFixed(1)),
        sodium: Number((acc.sodium + scaled.sodium).toFixed(1)),
      };
    },
    {
      entriesCount: 0,
      totalServings: 0,
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      fiber: 0,
      sugar: 0,
      sodium: 0,
    }
  );
}
