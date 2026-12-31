import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { ALL_PLATFORMS_MAP, getPlatformLocations } from '../data/catalog';
import { MAIN_CATEGORY_MAP } from '../data/categories';
import { usePortal } from './PortalContext';
import {
  getTodayISO,
  getCurrentTimeHHMM,
  getNextRecurrenceDate,
  isTaskOverdue,
  computeProgressStats,
} from '../utils/scheduleUtils';

const ScheduleContext = createContext(null);
const STORAGE_KEY = 'techpath_schedule_tasks';

function readStoredTasks() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set();
    return parsed.filter((item) => {
      if (!item || typeof item.id !== 'string' || seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  } catch {
    return [];
  }
}

export function ScheduleProvider({ children }) {
  const { pushToast } = usePortal();
  const [tasks, setTasks] = useState(() => readStoredTasks());
  const notifiedIdsRef = useRef(new Set());

  // Modal orchestration state (accessible from ANY page/PlatformCard)
  const [scheduleModal, setScheduleModal] = useState(null); // { mode: 'create'|'edit', initialData }
  const [completeModal, setCompleteModal] = useState(null); // { task, mode: 'complete'|'rating' }
  const [detailTaskId, setDetailTaskId] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota errors
    }
  }, [tasks]);

  // In-tab browser reminder checker (runs only while the page is open)
  useEffect(() => {
    const checkReminders = () => {
      const today = getTodayISO();
      const nowTime = getCurrentTimeHHMM();
      for (const task of tasks) {
        if (task.status === 'completed') continue;
        if (!task.reminderTime || task.scheduledDate !== today) continue;
        const key = `${task.id}-${task.scheduledDate}-${task.reminderTime}`;
        if (notifiedIdsRef.current.has(key)) continue;
        if (nowTime === task.reminderTime) {
          notifiedIdsRef.current.add(key);
          pushToast(`Reminder: ${task.title}`, 'schedule');
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            try {
              new Notification('TechPath Schedule Reminder', {
                body: `${task.title}${task.platformName ? ` on ${task.platformName}` : ''}`,
                icon: '/favicon.svg',
              });
            } catch {
              // Ignore browser notification errors
            }
          }
        }
      }
    };
    checkReminders();
    const interval = setInterval(checkReminders, 30000);
    return () => clearInterval(interval);
  }, [tasks, pushToast]);

  const openScheduleForPlatform = useCallback((platform, context = {}) => {
    const locs = getPlatformLocations(platform.id);
    const preferredLoc =
      (context.categorySlug &&
        locs.find(
          (l) =>
            l.categorySlug === context.categorySlug &&
            (!context.subcategorySlug || l.subcategorySlug === context.subcategorySlug)
        )) ||
      locs[0] ||
      null;

    const categorySlug =
      context.categorySlug ||
      preferredLoc?.categorySlug ||
      platform.mainCategorySlug ||
      'job-career-platforms';
    const category = MAIN_CATEGORY_MAP[categorySlug];
    const subcategorySlug =
      context.subcategorySlug ||
      preferredLoc?.subcategorySlug ||
      category?.subcategories?.[0]?.slug ||
      '';

    setScheduleModal({
      mode: 'create',
      initialData: {
        isCustom: false,
        platformId: platform.id,
        platformName: platform.name,
        platformUrl: platform.websiteUrl || '',
        playStoreUrl: platform.playStoreUrl || '',
        categorySlug,
        subcategorySlug,
        title: `Practice on ${platform.name}`,
        topic: '',
        target: '',
        scheduledDate: context.scheduledDate || getTodayISO(),
        startTime: '09:00',
        endTime: '10:00',
        durationMinutes: 60,
        priority: 'Medium',
        notes: '',
        reminderTime: '',
        recurrence: 'none',
        customRepeatDays: 2,
      },
    });
  }, []);

  const openCustomSchedule = useCallback((scheduledDate = null) => {
    setScheduleModal({
      mode: 'create',
      initialData: {
        isCustom: true,
        platformId: '',
        platformName: '',
        platformUrl: '',
        playStoreUrl: '',
        categorySlug: 'custom',
        subcategorySlug: '',
        title: '',
        topic: '',
        target: '',
        scheduledDate: scheduledDate || getTodayISO(),
        startTime: '09:00',
        endTime: '10:00',
        durationMinutes: 60,
        priority: 'Medium',
        notes: '',
        reminderTime: '',
        recurrence: 'none',
        customRepeatDays: 2,
      },
    });
  }, []);

  const openEditSchedule = useCallback((task) => {
    setScheduleModal({
      mode: 'edit',
      initialData: { ...task },
    });
  }, []);

  const closeScheduleModal = useCallback(() => {
    setScheduleModal(null);
  }, []);

  const addTask = useCallback(
    (payload) => {
      const id = `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const platform = payload.platformId ? ALL_PLATFORMS_MAP[payload.platformId] : null;
      const newTask = {
        ...payload,
        id,
        platformLogo: platform?.logo || '',
        status: 'pending',
        createdAt: new Date().toISOString(),
        completedAt: null,
        completion: null,
        rating: null,
        review: null,
      };
      setTasks((prev) => [newTask, ...prev]);
      setScheduleModal(null);
      pushToast(`Scheduled "${newTask.title}"`, 'schedule');
      return newTask;
    },
    [pushToast]
  );

  const updateTask = useCallback(
    (taskId, updates) => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== taskId) return t;
          const platform = updates.platformId ? ALL_PLATFORMS_MAP[updates.platformId] : null;
          return {
            ...t,
            ...updates,
            platformLogo:
              updates.platformId !== undefined
                ? platform?.logo || ''
                : t.platformLogo,
          };
        })
      );
      setScheduleModal(null);
      pushToast('Updated scheduled task', 'success');
    },
    [pushToast]
  );

  const deleteTask = useCallback(
    (taskId) => {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      setDetailTaskId((prev) => (prev === taskId ? null : prev));
      pushToast('Task deleted from My Schedule', 'neutral');
    },
    [pushToast]
  );

  const openCompleteModal = useCallback((task, mode = 'complete') => {
    setCompleteModal({ task, mode });
  }, []);

  const closeCompleteModal = useCallback(() => {
    setCompleteModal(null);
  }, []);

  const completeTask = useCallback(
    (taskId, completionData, scheduleNextRecurring = false) => {
      let nextRecurringTask = null;
      setTasks((prev) => {
        const updated = prev.map((t) => {
          if (t.id !== taskId) return t;
          if (scheduleNextRecurring && t.recurrence && t.recurrence !== 'none') {
            const nextDate = getNextRecurrenceDate(t);
            if (nextDate) {
              nextRecurringTask = {
                ...t,
                id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                scheduledDate: nextDate,
                status: 'pending',
                createdAt: new Date().toISOString(),
                completedAt: null,
                completion: null,
                rating: null,
                review: null,
              };
            }
          }
          return {
            ...t,
            status: 'completed',
            completedAt: t.completedAt || new Date().toISOString(),
            completion: {
              targetMet: completionData.targetMet,
              whatLearned: completionData.whatLearned,
              achievement: completionData.achievement,
              notes: completionData.notes,
            },
            rating: completionData.rating,
            review: {
              sessionExperience: completionData.sessionExperience,
              difficulty: completionData.difficulty,
              improvement: completionData.improvement,
            },
          };
        });
        return nextRecurringTask ? [nextRecurringTask, ...updated] : updated;
      });
      setCompleteModal(null);
      pushToast(
        nextRecurringTask
          ? 'Task completed & next recurring session scheduled!'
          : 'Task marked as completed!',
        'success'
      );
    },
    [pushToast]
  );

  const updateTaskRating = useCallback(
    (taskId, ratingData) => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            completion: ratingData.completion ?? t.completion,
            rating: ratingData.rating,
            review: ratingData.review ?? t.review,
          };
        })
      );
      setCompleteModal(null);
      pushToast('Updated rating and review', 'success');
    },
    [pushToast]
  );

  const getPendingCountForPlatform = useCallback(
    (platformId) =>
      tasks.filter((t) => t.platformId === platformId && t.status !== 'completed').length,
    [tasks]
  );

  const stats = useMemo(() => computeProgressStats(tasks), [tasks]);

  const detailTask = useMemo(
    () => (detailTaskId ? tasks.find((t) => t.id === detailTaskId) || null : null),
    [detailTaskId, tasks]
  );

  const value = useMemo(
    () => ({
      tasks,
      stats,
      scheduleModal,
      completeModal,
      detailTask,
      openScheduleForPlatform,
      openCustomSchedule,
      openEditSchedule,
      closeScheduleModal,
      addTask,
      updateTask,
      deleteTask,
      openCompleteModal,
      closeCompleteModal,
      completeTask,
      updateTaskRating,
      setDetailTaskId,
      getPendingCountForPlatform,
      isTaskOverdue,
    }),
    [
      tasks,
      stats,
      scheduleModal,
      completeModal,
      detailTask,
      openScheduleForPlatform,
      openCustomSchedule,
      openEditSchedule,
      closeScheduleModal,
      addTask,
      updateTask,
      deleteTask,
      openCompleteModal,
      closeCompleteModal,
      completeTask,
      updateTaskRating,
      getPendingCountForPlatform,
    ]
  );

  return <ScheduleContext.Provider value={value}>{children}</ScheduleContext.Provider>;
}

export function useSchedule() {
  const ctx = useContext(ScheduleContext);
  if (!ctx) {
    throw new Error('useSchedule must be used within a ScheduleProvider');
  }
  return ctx;
}
