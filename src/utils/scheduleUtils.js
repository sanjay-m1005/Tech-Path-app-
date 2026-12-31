import { MAIN_CATEGORY_MAP } from '../data/categories';

export const RATING_LABELS = {
  1: 'Poor',
  2: 'Below Average',
  3: 'Average',
  4: 'Good',
  5: 'Excellent',
};

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentTimeHHMM() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function addMinutesToTime(hhmm, mins) {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return '10:00';
  const [h, m] = hhmm.split(':').map(Number);
  const total = (h * 60 + m + mins) % (24 * 60);
  const nh = String(Math.floor(total / 60)).padStart(2, '0');
  const nm = String(total % 60).padStart(2, '0');
  return `${nh}:${nm}`;
}

export function computeDurationMinutes(startTime, endTime) {
  if (!startTime || !endTime) return 60;
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return 60;
  const diff = eh * 60 + em - (sh * 60 + sm);
  return diff > 0 ? diff : 0;
}

export function formatMinutes(totalMins) {
  const mins = Math.max(0, Math.round(Number(totalMins) || 0));
  if (mins === 0) return '0 min';
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const r = mins % 60;
  return r === 0 ? `${h} hr` : `${h} hr ${r} min`;
}

export function formatDateLabel(isoDate) {
  if (!isoDate) return 'No date';
  const today = getTodayISO();
  if (isoDate === today) return 'Today';

  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tmw = `${tomorrowDate.getFullYear()}-${String(tomorrowDate.getMonth() + 1).padStart(2, '0')}-${String(tomorrowDate.getDate()).padStart(2, '0')}`;
  if (isoDate === tmw) return 'Tomorrow';

  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatTime12h(hhmm) {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return '';
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function isTaskOverdue(task) {
  if (!task || task.status === 'completed') return false;
  const today = getTodayISO();
  if (!task.scheduledDate) return false;
  if (task.scheduledDate < today) return true;
  if (task.scheduledDate === today && task.endTime) {
    return task.endTime < getCurrentTimeHHMM();
  }
  return false;
}

export function getTaskBucket(task) {
  if (task.status === 'completed') return 'completed';
  if (isTaskOverdue(task)) return 'overdue';
  const today = getTodayISO();
  if (task.scheduledDate === today) return 'today';
  if (task.scheduledDate > today) return 'upcoming';
  return 'pending';
}

export function getDisplayStatus(task) {
  if (task.status === 'completed') return 'completed';
  if (isTaskOverdue(task)) return 'overdue';
  return 'pending';
}

export function addDaysISO(isoDate, days) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export function getNextRecurrenceDate(task) {
  if (!task.recurrence || task.recurrence === 'none') return null;
  const base = task.scheduledDate || getTodayISO();
  if (task.recurrence === 'daily') return addDaysISO(base, 1);
  if (task.recurrence === 'weekly') return addDaysISO(base, 7);
  if (task.recurrence === 'custom') {
    const interval = Math.max(1, Number(task.customRepeatDays) || 2);
    return addDaysISO(base, interval);
  }
  return null;
}

export function computeProgressStats(tasks) {
  const total = tasks.length;
  let completed = 0;
  let pending = 0;
  let overdue = 0;
  let today = 0;
  let upcoming = 0;
  let totalMinutes = 0;
  let completedMinutes = 0;
  let ratingSum = 0;
  let ratingCount = 0;

  const byCategoryMap = new Map();

  for (const t of tasks) {
    const mins = Number(t.durationMinutes) || 0;
    totalMinutes += mins;

    const status = getDisplayStatus(t);
    const todayISO = getTodayISO();

    if (status === 'completed') {
      completed += 1;
      completedMinutes += mins;
      if (t.rating && t.rating >= 1 && t.rating <= 5) {
        ratingSum += t.rating;
        ratingCount += 1;
      }
    } else if (status === 'overdue') {
      overdue += 1;
      pending += 1;
    } else {
      pending += 1;
      if (t.scheduledDate === todayISO) today += 1;
      else if (t.scheduledDate > todayISO) upcoming += 1;
    }

    const catKey = t.categorySlug || 'custom';
    if (!byCategoryMap.has(catKey)) {
      const meta = MAIN_CATEGORY_MAP[catKey];
      byCategoryMap.set(catKey, {
        slug: catKey,
        name: meta ? meta.name : 'Custom / General',
        shortName: meta ? meta.shortName : 'Custom',
        accent: meta ? meta.accent : 'blue',
        total: 0,
        completed: 0,
        minutes: 0,
      });
    }
    const entry = byCategoryMap.get(catKey);
    entry.total += 1;
    if (status === 'completed') {
      entry.completed += 1;
      entry.minutes += mins;
    }
  }

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const averageRating = ratingCount > 0 ? Number((ratingSum / ratingCount).toFixed(1)) : 0;

  const categoryBreakdown = [...byCategoryMap.values()]
    .map((c) => ({
      ...c,
      percent: c.total > 0 ? Math.round((c.completed / c.total) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return {
    total,
    completed,
    pending,
    overdue,
    today,
    upcoming,
    completionRate,
    averageRating,
    ratingCount,
    totalMinutes,
    completedMinutes,
    categoryBreakdown,
  };
}
