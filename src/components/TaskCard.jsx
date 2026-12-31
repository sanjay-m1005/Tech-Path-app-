import { useState } from 'react';
import {
  ExternalLink,
  CheckCircle2,
  Pencil,
  Trash2,
  CalendarDays,
  Clock,
  Star,
  Repeat,
  Bell,
  Target,
  Eye,
} from 'lucide-react';
import { useSchedule } from '../context/ScheduleContext';
import {
  formatDateLabel,
  formatTime12h,
  formatMinutes,
  getDisplayStatus,
  RATING_LABELS,
} from '../utils/scheduleUtils';
import { MAIN_CATEGORY_MAP } from '../data/categories';
import './TaskCard.css';

export default function TaskCard({ task }) {
  const {
    openEditSchedule,
    openCompleteModal,
    deleteTask,
    setDetailTaskId,
  } = useSchedule();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const status = getDisplayStatus(task);
  const openUrl = task.platformUrl || task.playStoreUrl;
  const catMeta = MAIN_CATEGORY_MAP[task.categorySlug];
  const accent = catMeta?.accent || 'blue';

  return (
    <article className={`task-card task-card--${status}`} data-task-id={task.id}>
      <div className="task-card__top">
        <div className="task-card__badges">
          <span className={`status-pill status-pill--${status}`}>
            {status === 'completed'
              ? 'Completed'
              : status === 'overdue'
                ? 'Overdue'
                : 'Pending'}
          </span>
          <span className={`prio-pill prio-pill--${(task.priority || 'Medium').toLowerCase()}`}>
            {task.priority || 'Medium'}
          </span>
          <span className={`tag accent-tag--${accent}`}>
            {catMeta ? catMeta.shortName : 'Custom'}
          </span>
        </div>

        <div className="task-card__mini-icons">
          {task.reminderTime && (
            <span className="task-meta-icon" title={`Reminder at ${formatTime12h(task.reminderTime)}`}>
              <Bell size={14} aria-hidden="true" />
            </span>
          )}
          {task.recurrence && task.recurrence !== 'none' && (
            <span className="task-meta-icon" title={`Recurring: ${task.recurrence}`}>
              <Repeat size={14} aria-hidden="true" />
            </span>
          )}
        </div>
      </div>

      <div className="task-card__body">
        <h3 className="task-card__title">{task.title}</h3>
        <p className="task-card__context">
          <strong>{task.platformName || 'Custom Task'}</strong>
          {task.subcategoryName ? ` · ${task.subcategoryName}` : ''}
          {task.topic ? ` · Topic: ${task.topic}` : ''}
        </p>

        {task.target && (
          <p className="task-card__target">
            <Target size={14} aria-hidden="true" />
            <span>{task.target}</span>
          </p>
        )}

        <div className="task-card__schedule-row">
          <span>
            <CalendarDays size={14} aria-hidden="true" />
            {formatDateLabel(task.scheduledDate)}
            {task.startTime ? ` · ${formatTime12h(task.startTime)}` : ''}
            {task.endTime ? `–${formatTime12h(task.endTime)}` : ''}
          </span>
          <span>
            <Clock size={14} aria-hidden="true" />
            {formatMinutes(task.durationMinutes)}
          </span>
        </div>

        {status === 'completed' && task.rating && (
          <div className="task-card__rating">
            <div className="task-card__stars" aria-label={`Rated ${task.rating} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  size={14}
                  color={s <= task.rating ? '#d97706' : '#cbd5e1'}
                  fill={s <= task.rating ? '#f59e0b' : 'none'}
                  aria-hidden="true"
                />
              ))}
            </div>
            <span>
              {task.rating}/5 · {RATING_LABELS[task.rating]}
            </span>
          </div>
        )}
      </div>

      {confirmDelete ? (
        <div className="task-card__confirm" role="alertdialog">
          <span>Delete this task?</span>
          <div className="task-card__confirm-btns">
            <button
              type="button"
              className="btn btn-outline task-btn-sm"
              onClick={() => setConfirmDelete(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger-solid task-btn-sm"
              onClick={() => deleteTask(task.id)}
            >
              Delete
            </button>
          </div>
        </div>
      ) : (
        <div className="task-card__actions">
          <div className="task-card__primary-actions">
            {openUrl && (
              <a
                href={openUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline task-btn-sm"
                title="Open platform in a new tab (does not auto-complete task)"
              >
                <ExternalLink size={14} aria-hidden="true" />
                Open Platform
              </a>
            )}

            {status === 'completed' ? (
              <button
                type="button"
                className="btn btn-soft-blue task-btn-sm"
                onClick={() => openCompleteModal(task, 'rating')}
              >
                <Star size={14} aria-hidden="true" />
                Edit Rating
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary task-btn-sm"
                onClick={() => openCompleteModal(task, 'complete')}
              >
                <CheckCircle2 size={14} aria-hidden="true" />
                Mark as Completed
              </button>
            )}
          </div>

          <div className="task-card__secondary-actions">
            <button
              type="button"
              className="icon-action-btn"
              onClick={() => setDetailTaskId(task.id)}
              aria-label={`View details for ${task.title}`}
              title="View details"
            >
              <Eye size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="icon-action-btn"
              onClick={() => openEditSchedule(task)}
              aria-label={`Edit or reschedule ${task.title}`}
              title="Edit / Reschedule"
            >
              <Pencil size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="icon-action-btn icon-action-btn--danger"
              onClick={() => setConfirmDelete(true)}
              aria-label={`Delete ${task.title}`}
              title="Delete task"
            >
              <Trash2 size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
