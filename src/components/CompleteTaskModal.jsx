import { useState, useEffect } from 'react';
import { CheckCircle2, Star, X } from 'lucide-react';
import { useSchedule } from '../context/ScheduleContext';
import { RATING_LABELS } from '../utils/scheduleUtils';
import './ScheduleModals.css';

export default function CompleteTaskModal() {
  const { completeModal, closeCompleteModal, completeTask, updateTaskRating } = useSchedule();

  const [targetMet, setTargetMet] = useState('Yes, fully');
  const [whatLearned, setWhatLearned] = useState('');
  const [achievement, setAchievement] = useState('');
  const [notes, setNotes] = useState('');
  const [rating, setRating] = useState(4);
  const [sessionExperience, setSessionExperience] = useState('');
  const [difficulty, setDifficulty] = useState('Moderate');
  const [improvement, setImprovement] = useState('');
  const [scheduleNext, setScheduleNext] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!completeModal?.task) return;
    const t = completeModal.task;
    setTargetMet(t.completion?.targetMet || 'Yes, fully');
    setWhatLearned(t.completion?.whatLearned || '');
    setAchievement(t.completion?.achievement || '');
    setNotes(t.completion?.notes || '');
    setRating(t.rating || 4);
    setSessionExperience(t.review?.sessionExperience || '');
    setDifficulty(t.review?.difficulty || 'Moderate');
    setImprovement(t.review?.improvement || '');
    setScheduleNext(Boolean(t.recurrence && t.recurrence !== 'none'));
    setError('');
  }, [completeModal]);

  useEffect(() => {
    if (!completeModal) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeCompleteModal();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [completeModal, closeCompleteModal]);

  if (!completeModal?.task) return null;

  const { task, mode } = completeModal;
  const isRatingEdit = mode === 'rating';
  const hasRecurrence = task.recurrence && task.recurrence !== 'none';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isRatingEdit && !whatLearned.trim()) {
      setError('Please share briefly what you learned in this session.');
      return;
    }

    if (isRatingEdit) {
      updateTaskRating(task.id, {
        rating,
        completion: {
          targetMet,
          whatLearned: whatLearned.trim(),
          achievement: achievement.trim(),
          notes: notes.trim(),
        },
        review: {
          sessionExperience: sessionExperience.trim(),
          difficulty,
          improvement: improvement.trim(),
        },
      });
    } else {
      completeTask(
        task.id,
        {
          targetMet,
          whatLearned: whatLearned.trim(),
          achievement: achievement.trim(),
          notes: notes.trim(),
          rating,
          sessionExperience: sessionExperience.trim(),
          difficulty,
          improvement: improvement.trim(),
        },
        hasRecurrence && scheduleNext
      );
    }
  };

  return (
    <div className="modal-backdrop" onClick={closeCompleteModal}>
      <div
        className="modal-panel modal-panel--narrow"
        role="dialog"
        aria-modal="true"
        aria-labelledby="complete-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="modal-header__eyebrow">
              {isRatingEdit ? <Star size={14} aria-hidden="true" /> : <CheckCircle2 size={14} aria-hidden="true" />}
              {isRatingEdit ? 'Edit Rating & Review' : 'Manual Task Completion'}
            </span>
            <h2 id="complete-modal-title" className="modal-header__title">
              {isRatingEdit ? 'Update Session Rating' : 'Mark as Completed'}
            </h2>
            <p className="modal-header__subtitle">{task.title}</p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={closeCompleteModal}
            aria-label="Close completion dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body" id="complete-task-form">
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          {/* 1. Target Completed? */}
          <div className="form-field">
            <span className="form-label">Did you complete your target?</span>
            <div className="target-choices" role="group" aria-label="Target completion status">
              {['Yes, fully', 'Partially', 'Not yet'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={`target-choice ${targetMet === opt ? 'target-choice--active' : ''}`}
                  onClick={() => setTargetMet(opt)}
                  aria-pressed={targetMet === opt}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* 2. What did you learn? */}
          <div className="form-field">
            <label htmlFor="comp-learned" className="form-label">
              What did you learn?{!isRatingEdit && <span className="form-label__req">*</span>}
            </label>
            <textarea
              id="comp-learned"
              className="form-textarea"
              placeholder="Summarize key concepts, tricks, or insights you picked up..."
              value={whatLearned}
              onChange={(e) => {
                setWhatLearned(e.target.value);
                if (error) setError('');
              }}
            />
          </div>

          {/* 3. What did you achieve? */}
          <div className="form-field">
            <label htmlFor="comp-achieve" className="form-label">
              What did you achieve?
            </label>
            <input
              id="comp-achieve"
              type="text"
              className="form-input"
              placeholder="e.g. Solved 20/20 percentage problems with 90% accuracy"
              value={achievement}
              onChange={(e) => setAchievement(e.target.value)}
            />
          </div>

          {/* 4. Optional notes */}
          <div className="form-field">
            <label htmlFor="comp-notes" className="form-label">
              Optional Notes
            </label>
            <input
              id="comp-notes"
              type="text"
              className="form-input"
              placeholder="Any extra links or reminders for revision..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <hr className="form-divider" />

          {/* Star Rating System */}
          <div className="form-field">
            <span className="form-label">Rate this learning session (1–5 stars)</span>
            <div className="star-picker" role="group" aria-label="Session rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`star-btn ${star <= rating ? 'star-btn--active' : ''}`}
                  onClick={() => setRating(star)}
                  aria-label={`${star} star${star > 1 ? 's' : ''} — ${RATING_LABELS[star]}`}
                  aria-pressed={star === rating}
                >
                  <Star size={20} fill={star <= rating ? 'currentColor' : 'none'} aria-hidden="true" />
                </button>
              ))}
              <span className="star-label">
                {rating} {rating === 1 ? 'Star' : 'Stars'} – {RATING_LABELS[rating]}
              </span>
            </div>
          </div>

          {/* Optional Review */}
          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="rev-exp" className="form-label">
                How was this learning session?
              </label>
              <input
                id="rev-exp"
                type="text"
                className="form-input"
                placeholder="e.g. Focused and productive"
                value={sessionExperience}
                onChange={(e) => setSessionExperience(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="rev-diff" className="form-label">
                Was your target difficult?
              </label>
              <select
                id="rev-diff"
                className="form-select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="Easy">Easy</option>
                <option value="Moderate">Moderate</option>
                <option value="Challenging">Challenging</option>
                <option value="Very Difficult">Very Difficult</option>
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="rev-improve" className="form-label">
              What can you improve next time?
            </label>
            <input
              id="rev-improve"
              type="text"
              className="form-input"
              placeholder="e.g. Time myself strictly and review wrong answers immediately"
              value={improvement}
              onChange={(e) => setImprovement(e.target.value)}
            />
          </div>

          {!isRatingEdit && hasRecurrence && (
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={scheduleNext}
                onChange={(e) => setScheduleNext(e.target.checked)}
              />
              <span>
                Also schedule the next <strong>{task.recurrence}</strong> session automatically
              </span>
            </label>
          )}
        </form>

        <div className="modal-footer">
          <button type="button" className="btn btn-outline" onClick={closeCompleteModal}>
            Cancel
          </button>
          <button type="submit" form="complete-task-form" className="btn btn-primary">
            <CheckCircle2 size={16} aria-hidden="true" />
            {isRatingEdit ? 'Save Rating & Review' : 'Confirm Completion'}
          </button>
        </div>
      </div>
    </div>
  );
}
