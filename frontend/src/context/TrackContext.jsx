import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  addTrackOrder,
  deleteTrackEntry,
  getTrackByUser,
  getTracksByDate,
} from '../services/api';
import {
  formatBackendTrackDate,
  sumTrackedNutrition,
  toIsoDateInput,
} from '../utils/foodHelpers';
import { useAuth } from './AuthContext';

const DEFAULT_GOALS = {
  calories: 2000,
  protein: 120,
  carbs: 250,
  fats: 65,
  fiber: 30,
};

const TrackContext = createContext(null);

function loadGoals(userId) {
  if (!userId) return DEFAULT_GOALS;
  try {
    const raw = localStorage.getItem(`nutrify_goals_${userId}`);
    if (!raw) return DEFAULT_GOALS;
    const parsed = JSON.parse(raw);
    return {
      calories: Number(parsed.calories) || DEFAULT_GOALS.calories,
      protein: Number(parsed.protein) || DEFAULT_GOALS.protein,
      carbs: Number(parsed.carbs) || DEFAULT_GOALS.carbs,
      fats: Number(parsed.fats) || DEFAULT_GOALS.fats,
      fiber: Number(parsed.fiber) || DEFAULT_GOALS.fiber,
    };
  } catch {
    return DEFAULT_GOALS;
  }
}

export function TrackProvider({ children }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [selectedDate, setSelectedDate] = useState(() => toIsoDateInput(new Date()));
  const [tracks, setTracks] = useState([]);
  const [latestTrackRecord, setLatestTrackRecord] = useState(null);
  const [loadingTracks, setLoadingTracks] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [goals, setGoals] = useState(() => loadGoals(user?.id));

  useEffect(() => {
    setGoals(loadGoals(user?.id));
  }, [user?.id]);

  const updateGoals = useCallback(
    (nextGoals) => {
      const sanitized = {
        calories: Math.max(500, Number(nextGoals.calories) || DEFAULT_GOALS.calories),
        protein: Math.max(10, Number(nextGoals.protein) || DEFAULT_GOALS.protein),
        carbs: Math.max(20, Number(nextGoals.carbs) || DEFAULT_GOALS.carbs),
        fats: Math.max(10, Number(nextGoals.fats) || DEFAULT_GOALS.fats),
        fiber: Math.max(5, Number(nextGoals.fiber) || DEFAULT_GOALS.fiber),
      };
      setGoals(sanitized);
      if (user?.id) {
        try {
          localStorage.setItem(`nutrify_goals_${user.id}`, JSON.stringify(sanitized));
        } catch {
          // Ignore storage error
        }
      }
    },
    [user?.id]
  );

  const refreshTracks = useCallback(
    async (dateOverride) => {
      const targetDate = dateOverride || selectedDate;
      if (!isAuthenticated || !user?.id || isAdmin) {
        setTracks([]);
        setLatestTrackRecord(null);
        setTrackError('');
        return;
      }

      setLoadingTracks(true);
      setTrackError('');
      try {
        const [dateTracks, singleTrack] = await Promise.all([
          getTracksByDate(user.id, targetDate),
          getTrackByUser(user.id).catch(() => null),
        ]);
        setTracks(Array.isArray(dateTracks) ? dateTracks : []);
        setLatestTrackRecord(singleTrack && typeof singleTrack === 'object' ? singleTrack : null);
      } catch (err) {
        if (err.status === 401) {
          logout();
          setTrackError('Session expired. Please sign in again.');
        } else {
          setTrackError(err.message || 'Unable to load nutrition tracking records.');
        }
      } finally {
        setLoadingTracks(false);
      }
    },
    [isAuthenticated, isAdmin, user?.id, selectedDate, logout]
  );

  useEffect(() => {
    refreshTracks(selectedDate);
  }, [selectedDate, refreshTracks]);

  const addToTrack = useCallback(
    async ({ foodId, quantity, date }) => {
      if (!isAuthenticated || !user?.id) {
        throw new Error('Please sign in to track food consumption.');
      }
      const parsedQty = Number(quantity);
      if (!foodId || Number.isNaN(parsedQty) || parsedQty <= 0) {
        throw new Error('Please enter a valid quantity greater than 0.');
      }

      const isoDate = date || selectedDate || toIsoDateInput(new Date());
      const backendDate = formatBackendTrackDate(isoDate);

      const response = await addTrackOrder({
        userId: user.id,
        foodId,
        quantity: parsedQty,
        date: backendDate,
      });

      if (isoDate === selectedDate) {
        await refreshTracks(isoDate);
      } else {
        setSelectedDate(isoDate);
      }

      return response;
    },
    [isAuthenticated, user?.id, selectedDate, refreshTracks]
  );

  const removeFromTrack = useCallback(
    async (trackId) => {
      if (!trackId) return;
      await deleteTrackEntry(trackId);
      await refreshTracks(selectedDate);
    },
    [selectedDate, refreshTracks]
  );

  const dailyTotals = useMemo(() => sumTrackedNutrition(tracks), [tracks]);

  const value = {
    selectedDate,
    setSelectedDate,
    tracks,
    latestTrackRecord,
    loadingTracks,
    trackError,
    dailyTotals,
    goals,
    updateGoals,
    refreshTracks,
    addToTrack,
    removeFromTrack,
  };

  return <TrackContext.Provider value={value}>{children}</TrackContext.Provider>;
}

export function useTrack() {
  const ctx = useContext(TrackContext);
  if (!ctx) {
    throw new Error('useTrack must be used inside TrackProvider');
  }
  return ctx;
}
