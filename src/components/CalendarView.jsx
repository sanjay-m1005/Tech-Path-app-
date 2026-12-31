import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, CalendarDays, Clock } from 'lucide-react';
import { useSchedule } from '../context/ScheduleContext';
import {
  getTodayISO,
  getDisplayStatus,
  formatDateLabel,
  formatTime12h,
  formatMinutes,
} from '../utils/scheduleUtils';
import './CalendarView.css';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarView({ tasks }) {
  const { openCustomSchedule, setDetailTaskId, openEditSchedule } = useSchedule();
  const todayISO = getTodayISO();
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [monthCursor, setMonthCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const tasksByDate = useMemo(() => {
    const map = new Map();
    for (const t of tasks) {
      if (!t.scheduledDate) continue;
      if (!map.has(t.scheduledDate)) map.set(t.scheduledDate, []);
      map.get(t.scheduledDate).push(t);
    }
    return map;
  }, [tasks]);

  const calendarCells = useMemo(() => {
    const year = monthCursor.getFullYear();
    const month = monthCursor.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDay; i += 1) {
      cells.push({ empty: true, key: `pad-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cells.push({
        empty: false,
        day,
        iso,
        tasks: tasksByDate.get(iso) || [],
      });
    }
    return cells;
  }, [monthCursor, tasksByDate]);

  const selectedTasks = useMemo(
    () => (tasksByDate.get(selectedDate) || []).slice().sort((a, b) => (a.startTime || '').localeCompare(b.startTime || '')),
    [tasksByDate, selectedDate]
  );

  const monthTitle = monthCursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const shiftMonth = (delta) => {
    setMonthCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  return (
    <div className="calendar-layout">
      <div className="calendar-card">
        <div className="calendar-card__header">
          <h2 className="calendar-card__month">{monthTitle}</h2>
          <div className="calendar-card__nav">
            <button
              type="button"
              className="btn btn-outline task-btn-sm"
              onClick={() => {
                const now = new Date();
                setMonthCursor(new Date(now.getFullYear(), now.getMonth(), 1));
                setSelectedDate(todayISO);
              }}
            >
              Today
            </button>
            <button
              type="button"
              className="icon-action-btn"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="icon-action-btn"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="calendar-weekdays" aria-hidden="true">
          {WEEKDAYS.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>

        <div className="calendar-grid" role="grid" aria-label={monthTitle}>
          {calendarCells.map((cell) => {
            if (cell.empty) {
              return <div key={cell.key} className="calendar-cell calendar-cell--empty" />;
            }
            const isToday = cell.iso === todayISO;
            const isSelected = cell.iso === selectedDate;
            return (
              <button
                key={cell.iso}
                type="button"
                className={`calendar-cell ${isToday ? 'calendar-cell--today' : ''} ${
                  isSelected ? 'calendar-cell--selected' : ''
                }`}
                onClick={() => setSelectedDate(cell.iso)}
                aria-label={`${cell.iso}, ${cell.tasks.length} tasks`}
                aria-pressed={isSelected}
              >
                <span className="calendar-cell__day">{cell.day}</span>
                {cell.tasks.length > 0 && (
                  <span className="calendar-cell__dots">
                    {cell.tasks.slice(0, 4).map((t) => {
                      const st = getDisplayStatus(t);
                      return (
                        <span key={t.id} className={`cal-dot cal-dot--${st}`} />
                      );
                    })}
                    {cell.tasks.length > 4 && (
                      <small className="cal-more">+{cell.tasks.length - 4}</small>
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="calendar-legend">
          <span>
            <i className="cal-dot cal-dot--pending" /> Pending
          </span>
          <span>
            <i className="cal-dot cal-dot--overdue" /> Overdue
          </span>
          <span>
            <i className="cal-dot cal-dot--completed" /> Completed
          </span>
        </div>
      </div>

      {/* Selected Date Task List */}
      <aside className="calendar-sidebar">
        <div className="calendar-sidebar__header">
          <div>
            <h3>
              <CalendarDays size={17} aria-hidden="true" />
              {formatDateLabel(selectedDate)}
            </h3>
            <small>{selectedDate} · {selectedTasks.length} {selectedTasks.length === 1 ? 'task' : 'tasks'}</small>
          </div>
          <button
            type="button"
            className="btn btn-primary task-btn-sm"
            onClick={() => openCustomSchedule(selectedDate)}
          >
            <Plus size={14} aria-hidden="true" />
            Add Task
          </button>
        </div>

        {selectedTasks.length === 0 ? (
          <div className="calendar-empty">
            <p>No tasks scheduled for this date.</p>
            <button
              type="button"
              className="btn btn-soft-blue task-btn-sm"
              onClick={() => openCustomSchedule(selectedDate)}
            >
              Schedule a Task
            </button>
          </div>
        ) : (
          <ul className="calendar-task-list">
            {selectedTasks.map((t) => {
              const st = getDisplayStatus(t);
              return (
                <li key={t.id} className={`cal-task-item cal-task-item--${st}`}>
                  <button
                    type="button"
                    className="cal-task-item__btn"
                    onClick={() => setDetailTaskId(t.id)}
                  >
                    <div className="cal-task-item__top">
                      <span className={`status-pill status-pill--${st}`}>{st}</span>
                      <span className="cal-task-item__time">
                        <Clock size={12} aria-hidden="true" />
                        {t.startTime ? formatTime12h(t.startTime) : formatMinutes(t.durationMinutes)}
                      </span>
                    </div>
                    <strong>{t.title}</strong>
                    <small>{t.platformName || 'Custom Task'}</small>
                  </button>
                  <button
                    type="button"
                    className="cal-task-item__edit"
                    onClick={() => openEditSchedule(t)}
                  >
                    Edit / Reschedule
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </aside>
    </div>
  );
}
