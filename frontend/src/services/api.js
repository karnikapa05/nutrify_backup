const RAW_API_URL = (
  import.meta.env.VITE_API_URL || 'https://nutrify-backup-3.onrender.com'
).replace(/\/+$/, '');

export const API_BASE_URL = RAW_API_URL.endsWith('/api')
  ? RAW_API_URL
  : `${RAW_API_URL}/api`;

const TOKEN_KEY = 'nutrify_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, { method = 'GET', body, token, timeoutMs = 30000 } = {}) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  const authToken = token ?? getStoredToken();
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      const msg =
        (typeof payload === 'object' && (payload?.message || payload?.Message)) ||
        (typeof payload === 'string' && payload) ||
        `Request failed with status ${response.status}`;
      const err = new Error(msg);
      err.status = response.status;
      err.payload = payload;
      throw err;
    }

    return payload;
  } catch (error) {
    if (error.name === 'AbortError') {
      const timeoutErr = new Error(
        'Server took too long to respond. Please check that the backend is running and connected to MongoDB.'
      );
      timeoutErr.status = 408;
      throw timeoutErr;
    }
    throw error;
  } finally {
    clearTimeout(timerId);
  }
}

/**
 * POST /api/users/login
 */
export async function loginUser({ email, password }) {
  const data = await request('/users/login', {
    method: 'POST',
    body: { email, password },
  });

  const token = data?.Token || data?.token;
  if (!token) {
    throw new Error(data?.message || 'Invalid email or password.');
  }

  return { token, message: data.message, user: data.user || null };
}

/**
 * POST /api/users/register
 */
export async function registerUser({ name, age, email, password, height, weight, role = 'user' }) {
  return request('/users/register', {
    method: 'POST',
    body: {
      name: name.trim(),
      age: Number(age),
      email: email.trim(),
      password,
      height: Number(height),
      weight: Number(weight),
      role,
    },
  });
}

/**
 * GET /api/users/me
 */
export async function getMyProfile(tokenOverride) {
  return request('/users/me', { token: tokenOverride });
}

/**
 * PUT /api/users/me
 */
export async function updateMyProfile({ name, age, height, weight }) {
  return request('/users/me', {
    method: 'PUT',
    body: {
      name: name.trim(),
      age: Number(age),
      height: Number(height),
      weight: Number(weight),
    },
  });
}

/**
 * Admin: GET /api/users
 */
export async function getAllUsers() {
  const data = await request('/users');
  return Array.isArray(data) ? data : [];
}

/**
 * Admin: POST /api/users
 */
export async function createUserByAdmin(userData) {
  return request('/users', {
    method: 'POST',
    body: {
      ...userData,
      age: Number(userData.age),
      height: Number(userData.height),
      weight: Number(userData.weight),
    },
  });
}

/**
 * Admin: PUT /api/users/:id
 */
export async function updateUserByAdmin(userId, userData) {
  return request(`/users/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    body: {
      ...userData,
      age: Number(userData.age),
      height: Number(userData.height),
      weight: Number(userData.weight),
    },
  });
}

/**
 * Admin: DELETE /api/users/:id
 */
export async function deleteUserByAdmin(userId) {
  return request(`/users/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  });
}

/**
 * GET /api/foods/foods
 */
export async function getAllFoods() {
  const data = await request('/foods/foods');
  return Array.isArray(data) ? data : [];
}

/**
 * GET /api/foods/food/:name
 */
export async function searchFoodsByName(name) {
  const encoded = encodeURIComponent(name.trim());
  const data = await request(`/foods/food/${encoded}`);
  return Array.isArray(data) ? data : [];
}

/**
 * POST /api/foods/addnewfoods (Admin only)
 */
export async function addNewFood(foodData) {
  return request('/foods/addnewfoods', {
    method: 'POST',
    body: foodData,
  });
}

/**
 * PUT /api/foods/:id (Admin only)
 */
export async function updateFood(foodId, foodData) {
  return request(`/foods/${encodeURIComponent(foodId)}`, {
    method: 'PUT',
    body: foodData,
  });
}

/**
 * DELETE /api/foods/:id (Admin only)
 */
export async function deleteFood(foodId) {
  return request(`/foods/${encodeURIComponent(foodId)}`, {
    method: 'DELETE',
  });
}

/**
 * POST /api/tracks/addtracks
 */
export async function addTrackOrder({ userId, foodId, quantity, date }) {
  return request('/tracks/addtracks', {
    method: 'POST',
    body: {
      userId,
      foodId,
      quantity: Number(quantity),
      date,
    },
  });
}

/**
 * GET /api/tracks/mytrack/:id
 */
export async function getTrackByUser(userId) {
  return request(`/tracks/mytrack/${encodeURIComponent(userId)}`);
}

/**
 * GET /api/tracks/mytrack/:id/:date (date as YYYY-MM-DD)
 */
export async function getTracksByDate(userId, isoDate) {
  const data = await request(
    `/tracks/mytrack/${encodeURIComponent(userId)}/${encodeURIComponent(isoDate)}`
  );
  return Array.isArray(data) ? data : [];
}

/**
 * DELETE /api/tracks/:trackId
 */
export async function deleteTrackEntry(trackId) {
  return request(`/tracks/${encodeURIComponent(trackId)}`, {
    method: 'DELETE',
  });
}

/**
 * Admin: GET /api/tracks/stats
 */
export async function getAdminStats() {
  return request('/tracks/stats');
}
