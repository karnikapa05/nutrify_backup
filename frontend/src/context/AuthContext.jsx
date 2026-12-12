import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getMyProfile,
  getStoredToken,
  loginUser,
  registerUser,
  setStoredToken,
  updateMyProfile,
} from '../services/api';
import { decodeJwtPayload } from '../utils/foodHelpers';

const USER_PROFILE_KEY = 'nutrify_user_profile';

const AuthContext = createContext(null);

function isTokenExpired(decoded) {
  if (!decoded || !decoded.id) return true;
  if (typeof decoded.exp === 'number' && decoded.exp * 1000 <= Date.now()) {
    return true;
  }
  return false;
}

function loadUserFromStorage() {
  const token = getStoredToken();
  if (!token) return null;
  const decoded = decodeJwtPayload(token);
  if (isTokenExpired(decoded)) return null;

  let cachedProfile = {};
  try {
    const raw = localStorage.getItem(USER_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.email === decoded.email) {
        cachedProfile = parsed;
      }
    }
  } catch {
    // Ignore malformed cached profile
  }

  return {
    id: decoded.id,
    role: decoded.role || 'user',
    email: decoded.email || '',
    name: cachedProfile.name || (decoded.email ? decoded.email.split('@')[0] : 'Foodie'),
    age: cachedProfile.age,
    height: cachedProfile.height,
    weight: cachedProfile.weight,
  };
}

function persistCachedProfile(profile) {
  if (!profile?.email) return;
  try {
    localStorage.setItem(
      USER_PROFILE_KEY,
      JSON.stringify({
        email: profile.email,
        name: profile.name,
        age: profile.age,
        height: profile.height,
        weight: profile.weight,
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const stored = getStoredToken();
    const decoded = decodeJwtPayload(stored);
    if (isTokenExpired(decoded)) {
      setStoredToken(null);
      return null;
    }
    return stored;
  });
  const [user, setUser] = useState(() => loadUserFromStorage());

  const logout = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async (tokenOverride) => {
    const activeToken = tokenOverride || getStoredToken();
    if (!activeToken) return null;
    try {
      const profile = await getMyProfile(activeToken);
      if (profile?.id) {
        persistCachedProfile(profile);
        setUser(profile);
      }
      return profile;
    } catch (err) {
      if (err.status === 401) {
        logout();
      }
      return null;
    }
  }, [logout]);

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }
    const hydrated = loadUserFromStorage();
    if (!hydrated) {
      logout();
      return;
    }
    setUser(hydrated);
    refreshProfile(token);
  }, [token, logout, refreshProfile]);

  const login = useCallback(async ({ email, password }) => {
    const res = await loginUser({ email, password });
    setStoredToken(res.token);
    setToken(res.token);

    const decoded = decodeJwtPayload(res.token);
    const nextUser = res.user || {
      id: decoded?.id,
      role: decoded?.role || 'user',
      email: decoded?.email || email,
      name: email.split('@')[0],
    };

    persistCachedProfile(nextUser);
    setUser(nextUser);
    return { ...res, user: nextUser };
  }, []);

  const register = useCallback(async (formData) => {
    const res = await registerUser(formData);
    persistCachedProfile({
      email: formData.email.trim().toLowerCase(),
      name: formData.name.trim(),
      age: Number(formData.age),
      height: Number(formData.height),
      weight: Number(formData.weight),
    });
    return res;
  }, []);

  const updateProfile = useCallback(async (profileData) => {
    const res = await updateMyProfile(profileData);
    if (res?.user) {
      persistCachedProfile(res.user);
      setUser(res.user);
    }
    return res;
  }, []);

  const value = {
    token,
    user,
    isAuthenticated: Boolean(token && user?.id),
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
    refreshProfile,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
