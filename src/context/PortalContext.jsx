import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  ALL_PLATFORMS,
  ALL_PLATFORMS_MAP,
  TOTAL_SUBCATEGORIES,
} from '../data/catalog';
import { MAIN_CATEGORIES } from '../data/categories';

const PortalContext = createContext(null);
const PORTAL_STORAGE_KEY = 'techpath_my_portal_ids';

function readStoredIds() {
  try {
    const raw = window.localStorage.getItem(PORTAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((id) => typeof id === 'string' && ALL_PLATFORMS_MAP[id]))];
  } catch {
    return [];
  }
}

export function PortalProvider({ children }) {
  const [myPortalIds, setMyPortalIds] = useState(() => readStoredIds());
  const [toasts, setToasts] = useState([]);
  const toastTimerRef = useRef(new Map());

  useEffect(() => {
    try {
      window.localStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(myPortalIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [myPortalIds]);

  useEffect(() => {
    const timers = toastTimerRef.current;
    return () => {
      timers.forEach((timerId) => clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = toastTimerRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimerRef.current.delete(id);
    }
  }, []);

  const pushToast = useCallback(
    (message, type = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
      const timer = setTimeout(() => {
        dismissToast(id);
      }, 2800);
      toastTimerRef.current.set(id, timer);
    },
    [dismissToast]
  );

  const isInPortal = useCallback((id) => myPortalIds.includes(id), [myPortalIds]);

  const togglePortal = useCallback(
    (platformId) => {
      const platform = ALL_PLATFORMS_MAP[platformId];
      if (!platform) return;
      const alreadyInPortal = myPortalIds.includes(platformId);
      setMyPortalIds((prev) => {
        if (alreadyInPortal) {
          return prev.filter((id) => id !== platformId);
        }
        return prev.includes(platformId) ? prev : [...prev, platformId];
      });
      if (alreadyInPortal) {
        pushToast(`Removed ${platform.name} from My Portal`, 'neutral');
      } else {
        pushToast(`Added ${platform.name} to My Portal`, 'success');
      }
    },
    [myPortalIds, pushToast]
  );

  const removeFromPortal = useCallback(
    (platformId) => {
      const platform = ALL_PLATFORMS_MAP[platformId];
      setMyPortalIds((prev) => prev.filter((id) => id !== platformId));
      if (platform) {
        pushToast(`Removed ${platform.name} from My Portal`, 'neutral');
      }
    },
    [pushToast]
  );

  const clearPortal = useCallback(() => {
    setMyPortalIds([]);
    pushToast('Cleared all platforms from My Portal', 'neutral');
  }, [pushToast]);

  const myPortalPlatforms = useMemo(
    () => myPortalIds.map((id) => ALL_PLATFORMS_MAP[id]).filter(Boolean),
    [myPortalIds]
  );

  const value = useMemo(
    () => ({
      totalPlatforms: ALL_PLATFORMS.length,
      totalCategories: MAIN_CATEGORIES.length,
      totalSubcategories: TOTAL_SUBCATEGORIES,
      myPortalIds,
      myPortalPlatforms,
      isInPortal,
      togglePortal,
      removeFromPortal,
      clearPortal,
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      myPortalIds,
      myPortalPlatforms,
      isInPortal,
      togglePortal,
      removeFromPortal,
      clearPortal,
      toasts,
      pushToast,
      dismissToast,
    ]
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal must be used within a PortalProvider');
  }
  return ctx;
}
