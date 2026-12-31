import { useState, useEffect } from 'react';
import {
  X,
  ExternalLink,
  CheckCircle2,
  Pencil,
  Trash2,
  Star,
  CalendarDays,
  Clock,
  Repeat,
  Bell,
} from 'lucide-react';
import { useSchedule } from '../context/ScheduleContext';
import {
  formatDateLabel,
  formatTime12h,
  formatMinutes,
  getDisplayStatus,
  RATING_LABELS,
} from '../utils/scheduleUtils';
import './ScheduleModals.css';

export default function TaskDetailModal() {
  const {
    detailTask,
    setDetailTaskId,
    openEditSchedule,
    openCompleteModal,
    deleteTask,
  } = useSchedule();
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
  }, [detailTask?.id]);

  useEffect(() => {
    if (!detailTask) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setDetailTaskId(null);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [detailTask, setDetailTaskId]);

  if (!detailTask) return null;

  const status = getDisplayStatus(detailTask);
  const openUrl = detailTask.platformUrl || detailTask.playStoreUrl;

  return (
    <div className="modal-backdrop" onClick={() => setDetailTaskId(null)}>
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="modal-header__eyebrow">
              {status === 'completed'
                ? 'Completed Task'
                : status === 'overdue'
                  ? 'Overdue Task'
                  : 'Scheduled Task'}
              {' · '}
              {detailTask.priority} Priority
            </span>
            <h2 id="detail-modal-title" className="modal-header__title">
              {detailTask.title}
            </h2>
            <p className="modal-header__subtitle">
              {detailTask.categoryName || 'Custom / General'}
              {detailTask.subcategoryName ? ` › ${detailTask.subcategoryName}` : ''}
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={() => setDetailTaskId(null)}
            aria-label="Close task details"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          <div className="detail-meta-grid">
            <div className="detail-meta-item">
              <small>Platform / Resource</small>
              <strong>{detailTask.platformName || 'Self-Study / Custom'}</strong>
            </div>
            <div className="detail-meta-item">
              <small>Topic</small>
              <strong>{detailTask.topic || 'Not specified'}</strong>
            </div>
            <div className="detail-meta-item">
              <small>
                <CalendarDays size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                Date &amp; Time
              </small>
              <strong>
                {formatDateLabel(detailTask.scheduledDate)}
                {detailTask.startTime ? ` · ${formatTime12h(detailTask.startTime)}` : ''}
                {detailTask.endTime ? ` – ${formatTime12h(detailTask.endTime)}` : ''}
              </strong>
            </div>
            <div className="detail-meta-item">
              <small>
                <Clock size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                Duration
              </small>
              <strong>{formatMinutes(detailTask.durationMinutes)}</strong>
            </div>
            {detailTask.reminderTime && (
              <div className="detail-meta-item">
                <small>
                  <Bell size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                  Reminder
                </small>
                <strong>{formatTime12h(detailTask.reminderTime)}</strong>
              </div>
            )}
            {detailTask.recurrence && detailTask.recurrence !== 'none' && (
              <div className="detail-meta-item">
                <small>
                  <Repeat size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                  Repeats
                </small>
                <strong>
                  {detailTask.recurrence === 'custom'
                    ? `Every ${detailTask.customRepeatDays} days`
                    : detailTask.recurrence}
                </strong>
              </div>
            )}
          </div>

          {detailTask.target && (
            <div className="detail-block">
              <h4>Personal Target</h4>
              <p>{detailTask.target}</p>
            </div>
          )}

          {detailTask.notes && (
            <div className="detail-block">
              <h4>Additional Notes</h4>
              <p>{detailTask.notes}</p>
            </div>
          )}

          {status === 'completed' && detailTask.completion && (
            <div className="detail-block detail-block--success">
              <h4>Completion Summary</h4>
              <p>
                <strong>Target Completed:</strong> {detailTask.completion.targetMet}
                {detailTask.completion.whatLearned
                  ? `\n\nWhat I Learned:\n${detailTask.completion.whatLearned}`
                  : ''}
                {detailTask.completion.achievement
                  ? `\n\nAchievement:\n${detailTask.completion.achievement}`
                  : ''}
                {detailTask.completion.notes ? `\n\nNotes:\n${detailTask.completion.notes}` : ''}
              </p>
            </div>
          )}

          {status === 'completed' && detailTask.rating && (
            <div className="detail-block">
              <h4>Session Rating &amp; Review</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={18}
                    color={s <= detailTask.rating ? '#d97706' : '#cbd5e1'}
                    fill={s <= detailTask.rating ? '#f59e0b' : 'none'}
                    aria-hidden="true"
                  />
                ))}
                <span style={{ marginLeft: 8, fontWeight: 700, fontSize: '0.88rem', color: '#b45309' }}>
                  {detailTask.rating} / 5 — {RATING_LABELS[detailTask.rating]}
                </span>
              </div>
              {detailTask.review && (
                <p>
                  {detailTask.review.sessionExperience && (
                    <>
                      <strong>Experience:</strong> {detailTask.review.sessionExperience}
                      {'\n'}
                    </>
                  )}
                  {detailTask.review.difficulty && (
                    <>
                      <strong>Difficulty:</strong> {detailTask.review.difficulty}
                      {'\n'}
                    </>
                  )}
                  {detailTask.review.improvement && (
                    <>
                      <strong>Next Time:</strong> {detailTask.review.improvement}
                    </>
                  )}
                </p>
              )}
            </div>
          )}

          {confirmDelete && (
            <div className="detail-confirm-delete" role="alertdialog">
              <span>Delete this task permanently?</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ minHeight: 34, padding: '6px 12px', fontSize: '0.8rem' }}
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger-solid"
                  style={{ minHeight: 34, padding: '6px 12px', fontSize: '0.8rem' }}
                  onClick={() => deleteTask(detailTask.id)}
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          {!confirmDelete && (
            <button
              type="button"
              className="btn btn-danger-outline"
              style={{ marginRight: 'auto' }}
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 size={15} aria-hidden="true" />
              Delete
            </button>
          )}

          {openUrl && (
            <a
              href={openUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              <ExternalLink size={15} aria-hidden="true" />
              Open Platform
            </a>
          )}

          <button
            type="button"
            className="btn btn-soft-blue"
            onClick={() => {
              const t = detailTask;
              setDetailTaskId(null);
              openEditSchedule(t);
            }}
          >
            <Pencil size={15} aria-hidden="true" />
            Edit
          </button>

          {status === 'completed' ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const t = detailTask;
                setDetailTaskId(null);
                openCompleteModal(t, 'rating');
              }}
            >
              <Star size={15} aria-hidden="true" />
              Edit Rating
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const t = detailTask;
                setDetailTaskId(null);
                openCompleteModal(t, 'complete');
              }}
            >
              <CheckCircle2 size={15} aria-hidden="true" />
              Mark Completed
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
