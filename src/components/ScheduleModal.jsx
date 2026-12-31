import { useState, useEffect, useMemo } from 'react';
import { CalendarPlus, X, Bell, Repeat } from 'lucide-react';
import { MAIN_CATEGORIES, MAIN_CATEGORY_MAP } from '../data/categories';
import { ALL_PLATFORMS, ALL_PLATFORMS_MAP } from '../data/catalog';
import { useSchedule } from '../context/ScheduleContext';
import { computeDurationMinutes, getTodayISO } from '../utils/scheduleUtils';
import './ScheduleModals.css';

export default function ScheduleModal() {
  const { scheduleModal, closeScheduleModal, addTask, updateTask } = useSchedule();

  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [notifStatus, setNotifStatus] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  useEffect(() => {
    if (scheduleModal?.initialData) {
      setForm({
        isCustom: Boolean(scheduleModal.initialData.isCustom),
        platformId: scheduleModal.initialData.platformId || '',
        platformName: scheduleModal.initialData.platformName || '',
        platformUrl: scheduleModal.initialData.platformUrl || '',
        playStoreUrl: scheduleModal.initialData.playStoreUrl || '',
        categorySlug: scheduleModal.initialData.categorySlug || 'custom',
        subcategorySlug: scheduleModal.initialData.subcategorySlug || '',
        title: scheduleModal.initialData.title || '',
        topic: scheduleModal.initialData.topic || '',
        target: scheduleModal.initialData.target || '',
        scheduledDate: scheduleModal.initialData.scheduledDate || getTodayISO(),
        startTime: scheduleModal.initialData.startTime || '09:00',
        endTime: scheduleModal.initialData.endTime || '10:00',
        durationMinutes: scheduleModal.initialData.durationMinutes || 60,
        priority: scheduleModal.initialData.priority || 'Medium',
        notes: scheduleModal.initialData.notes || '',
        reminderTime: scheduleModal.initialData.reminderTime || '',
        recurrence: scheduleModal.initialData.recurrence || 'none',
        customRepeatDays: scheduleModal.initialData.customRepeatDays || 2,
      });
      setError('');
    } else {
      setForm(null);
    }
  }, [scheduleModal]);

  useEffect(() => {
    if (!scheduleModal) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeScheduleModal();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [scheduleModal, closeScheduleModal]);

  const subcategories = useMemo(() => {
    if (!form?.categorySlug || form.categorySlug === 'custom') return [];
    return MAIN_CATEGORY_MAP[form.categorySlug]?.subcategories || [];
  }, [form?.categorySlug]);

  const sortedPlatforms = useMemo(
    () => [...ALL_PLATFORMS].sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  if (!scheduleModal || !form) return null;

  const isEdit = scheduleModal.mode === 'edit';

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
  };

  const handleTimeChange = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      const diff = computeDurationMinutes(next.startTime, next.endTime);
      if (diff > 0) next.durationMinutes = diff;
      return next;
    });
  };

  const handleCategoryChange = (slug) => {
    const subs = slug === 'custom' ? [] : MAIN_CATEGORY_MAP[slug]?.subcategories || [];
    setForm((prev) => ({
      ...prev,
      categorySlug: slug,
      subcategorySlug: subs[0]?.slug || '',
    }));
  };

  const handleDirectoryPlatformPick = (platformId) => {
    const p = ALL_PLATFORMS_MAP[platformId];
    if (!p) {
      setForm((prev) => ({ ...prev, platformId: '', platformName: '', platformUrl: '', playStoreUrl: '' }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      platformId: p.id,
      platformName: p.name,
      platformUrl: p.websiteUrl || '',
      playStoreUrl: p.playStoreUrl || '',
      title: prev.title || `Practice on ${p.name}`,
    }));
  };

  const requestNotificationPermission = async () => {
    if (typeof Notification === 'undefined') return;
    try {
      const res = await Notification.requestPermission();
      setNotifStatus(res);
    } catch {
      setNotifStatus('denied');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) {
      setError('Please enter a Task Title.');
      return;
    }
    if (!form.scheduledDate) {
      setError('Please select a Scheduled Date.');
      return;
    }
    if (form.platformUrl.trim() && !/^https?:\/\//i.test(form.platformUrl.trim())) {
      setError('Platform URL must start with http:// or https://');
      return;
    }

    const categoryObj = MAIN_CATEGORY_MAP[form.categorySlug];
    const subObj = categoryObj?.subcategories?.find((s) => s.slug === form.subcategorySlug);

    const payload = {
      isCustom: form.isCustom,
      platformId: form.isCustom ? '' : form.platformId,
      platformName: form.platformName.trim() || (form.isCustom ? 'Self-Study / Custom' : ''),
      platformUrl: form.platformUrl.trim(),
      playStoreUrl: form.isCustom ? '' : form.playStoreUrl,
      categorySlug: form.categorySlug,
      categoryName: categoryObj ? categoryObj.name : 'Custom / General',
      subcategorySlug: form.subcategorySlug,
      subcategoryName: subObj ? subObj.name : '',
      title,
      topic: form.topic.trim(),
      target: form.target.trim(),
      scheduledDate: form.scheduledDate,
      startTime: form.startTime,
      endTime: form.endTime,
      durationMinutes: Math.max(5, Number(form.durationMinutes) || 30),
      priority: form.priority,
      notes: form.notes.trim(),
      reminderTime: form.reminderTime,
      recurrence: form.recurrence,
      customRepeatDays:
        form.recurrence === 'custom' ? Math.max(1, Number(form.customRepeatDays) || 2) : 0,
    };

    if (isEdit) {
      updateTask(scheduleModal.initialData.id, payload);
    } else {
      addTask(payload);
    }
  };

  return (
    <div className="modal-backdrop" onClick={closeScheduleModal}>
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="schedule-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="modal-header__eyebrow">
              <CalendarPlus size={14} aria-hidden="true" />
              {isEdit ? 'Edit / Reschedule Task' : 'Add Learning Task'}
            </span>
            <h2 id="schedule-modal-title" className="modal-header__title">
              {isEdit
                ? 'Update Scheduled Task'
                : form.isCustom
                  ? 'Create Custom Study Task'
                  : `Schedule ${form.platformName || 'Platform Task'}`}
            </h2>
            <p className="modal-header__subtitle">
              Plan your topic, personal target, date, time, priority, and reminders.
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={closeScheduleModal}
            aria-label="Close schedule form"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body" id="schedule-task-form">
          {/* Task Source Toggle (Platform vs Custom) */}
          <div className="form-mode-toggle" role="group" aria-label="Task type">
            <button
              type="button"
              className={`form-mode-toggle__btn ${!form.isCustom ? 'form-mode-toggle__btn--active' : ''}`}
              onClick={() => setField('isCustom', false)}
            >
              From TechPath Directory
            </button>
            <button
              type="button"
              className={`form-mode-toggle__btn ${form.isCustom ? 'form-mode-toggle__btn--active' : ''}`}
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  isCustom: true,
                  platformId: '',
                  playStoreUrl: '',
                }))
              }
            >
              Custom Task
            </button>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          {/* 1. Task Title */}
          <div className="form-field">
            <label htmlFor="sch-title" className="form-label">
              Task Title<span className="form-label__req">*</span>
            </label>
            <input
              id="sch-title"
              type="text"
              className="form-input"
              placeholder="e.g. Solve 20 Percentage questions on IndiaBIX"
              value={form.title}
              onChange={(e) => setField('title', e.target.value)}
              required
            />
          </div>

          {/* 2 & 3. Main Category & Subcategory */}
          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="sch-cat" className="form-label">
                Main Category
              </label>
              <select
                id="sch-cat"
                className="form-select"
                value={form.categorySlug}
                onChange={(e) => handleCategoryChange(e.target.value)}
              >
                <option value="custom">Custom / General</option>
                {MAIN_CATEGORIES.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.number}. {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="sch-subcat" className="form-label">
                Subcategory
              </label>
              <select
                id="sch-subcat"
                className="form-select"
                value={form.subcategorySlug}
                onChange={(e) => setField('subcategorySlug', e.target.value)}
                disabled={subcategories.length === 0}
              >
                {subcategories.length === 0 ? (
                  <option value="">Not applicable</option>
                ) : (
                  <>
                    <option value="">Select subcategory...</option>
                    {subcategories.map((sub) => (
                      <option key={sub.slug} value={sub.slug}>
                        {sub.name}
                      </option>
                    ))}
                  </>
                )}
              </select>
            </div>
          </div>

          {/* 4. Platform / App Name (+ optional URL for custom tasks) */}
          {!form.isCustom ? (
            <div className="form-field">
              <label htmlFor="sch-platform" className="form-label">
                Platform / App
              </label>
              <select
                id="sch-platform"
                className="form-select"
                value={form.platformId}
                onChange={(e) => handleDirectoryPlatformPick(e.target.value)}
              >
                <option value="">Select a platform...</option>
                {sortedPlatforms.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="sch-custom-platform" className="form-label">
                  Platform / Website Name
                </label>
                <input
                  id="sch-custom-platform"
                  type="text"
                  className="form-input"
                  placeholder="e.g. YouTube, Book, Official Docs"
                  value={form.platformName}
                  onChange={(e) => setField('platformName', e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="sch-custom-url" className="form-label">
                  Website URL (optional)
                </label>
                <input
                  id="sch-custom-url"
                  type="url"
                  className="form-input"
                  placeholder="https://example.com"
                  value={form.platformUrl}
                  onChange={(e) => setField('platformUrl', e.target.value)}
                />
              </div>
            </div>
          )}

          {/* 5 & 6. Topic & Personal Target */}
          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="sch-topic" className="form-label">
                Topic to Learn or Practice
              </label>
              <input
                id="sch-topic"
                type="text"
                className="form-input"
                placeholder="e.g. Percentage, React Hooks, SQL Joins"
                value={form.topic}
                onChange={(e) => setField('topic', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="sch-duration" className="form-label">
                Expected Duration (minutes)
              </label>
              <input
                id="sch-duration"
                type="number"
                min="5"
                max="720"
                step="5"
                className="form-input"
                value={form.durationMinutes}
                onChange={(e) => setField('durationMinutes', e.target.value)}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="sch-target" className="form-label">
              Personal Target
            </label>
            <input
              id="sch-target"
              type="text"
              className="form-input"
              placeholder="e.g. Learn the concept and solve 20 questions"
              value={form.target}
              onChange={(e) => setField('target', e.target.value)}
            />
          </div>

          {/* 7, 8, 9. Date, Start Time, End Time */}
          <div className="form-grid-3">
            <div className="form-field">
              <label htmlFor="sch-date" className="form-label">
                Scheduled Date<span className="form-label__req">*</span>
              </label>
              <input
                id="sch-date"
                type="date"
                className="form-input"
                value={form.scheduledDate}
                onChange={(e) => setField('scheduledDate', e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="sch-start" className="form-label">
                Start Time
              </label>
              <input
                id="sch-start"
                type="time"
                className="form-input"
                value={form.startTime}
                onChange={(e) => handleTimeChange('startTime', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="sch-end" className="form-label">
                End Time
              </label>
              <input
                id="sch-end"
                type="time"
                className="form-input"
                value={form.endTime}
                onChange={(e) => handleTimeChange('endTime', e.target.value)}
              />
            </div>
          </div>

          {/* 11. Priority */}
          <div className="form-field">
            <span className="form-label">Priority</span>
            <div className="priority-pills" role="group" aria-label="Task priority">
              {['High', 'Medium', 'Low'].map((level) => {
                const active = form.priority === level;
                return (
                  <button
                    key={level}
                    type="button"
                    className={`priority-pill ${
                      active ? `priority-pill--${level.toLowerCase()}-active` : ''
                    }`}
                    onClick={() => setField('priority', level)}
                    aria-pressed={active}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="form-divider" />

          {/* Reminders & Recurring */}
          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="sch-reminder" className="form-label">
                <Bell size={13} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: 4 }} />
                Reminder Time (optional)
              </label>
              <input
                id="sch-reminder"
                type="time"
                className="form-input"
                value={form.reminderTime}
                onChange={(e) => setField('reminderTime', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="sch-recurrence" className="form-label">
                <Repeat size={13} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: 4 }} />
                Recurring Task
              </label>
              <select
                id="sch-recurrence"
                className="form-select"
                value={form.recurrence}
                onChange={(e) => setField('recurrence', e.target.value)}
              >
                <option value="none">One-time task</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="custom">Custom repeat</option>
              </select>
            </div>
          </div>

          {form.recurrence === 'custom' && (
            <div className="form-field">
              <label htmlFor="sch-repeat-days" className="form-label">
                Repeat every (days)
              </label>
              <input
                id="sch-repeat-days"
                type="number"
                min="1"
                max="365"
                className="form-input"
                value={form.customRepeatDays}
                onChange={(e) => setField('customRepeatDays', e.target.value)}
              />
            </div>
          )}

          {form.reminderTime && (
            <div className="reminder-box">
              <div className="reminder-box__row">
                <span className="reminder-box__note">
                  <Bell size={14} aria-hidden="true" />
                  Reminders appear while TechPath is open in your browser.
                </span>
                {notifStatus === 'default' && (
                  <button
                    type="button"
                    className="btn btn-soft-blue"
                    style={{ minHeight: 32, padding: '5px 10px', fontSize: '0.76rem' }}
                    onClick={requestNotificationPermission}
                  >
                    Enable Browser Alert
                  </button>
                )}
                {notifStatus === 'granted' && (
                  <span className="tag tag-freelance">Notifications Enabled</span>
                )}
                {notifStatus === 'denied' && (
                  <span className="tag tag-neutral">In-app Toast Only</span>
                )}
              </div>
            </div>
          )}

          {/* 12. Additional Notes */}
          <div className="form-field">
            <label htmlFor="sch-notes" className="form-label">
              Additional Notes
            </label>
            <textarea
              id="sch-notes"
              className="form-textarea"
              placeholder="Any resources, chapters, links, or reminders for this session..."
              value={form.notes}
              onChange={(e) => setField('notes', e.target.value)}
            />
          </div>
        </form>

        <div className="modal-footer">
          <button type="button" className="btn btn-outline" onClick={closeScheduleModal}>
            Cancel
          </button>
          <button type="submit" form="schedule-task-form" className="btn btn-primary">
            <CalendarPlus size={16} aria-hidden="true" />
            {isEdit ? 'Save Changes' : 'Save to My Schedule'}
          </button>
        </div>
      </div>
    </div>
  );
}
