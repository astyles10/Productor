import { useState, useEffect, useRef, useCallback } from 'react';
import { toDateKey, formatDayHeading, REMINDER_OPTIONS } from '../utils/dateUtils';
import './TaskModal.css';

const PRIORITIES = [
  { value: 'low',    label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high',   label: 'High' },
];

const EMPTY_FORM = { title: '', description: '', priority: 'medium', type: 'task', time: '', reminder: '15' };

export default function TaskModal({ date, onClose, onSubmit }) {
  const [form, setForm]       = useState(EMPTY_FORM);
  const [error, setError]     = useState('');
  const [closing, setClosing] = useState(false);
  const titleRef              = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => titleRef.current?.focus(), 60);
    return () => clearTimeout(t);
  }, []);

  // Play the closing animation, then tell the parent to unmount us
  const handleClose = useCallback(() => {
    setClosing(true);
    setTimeout(onClose, 180);
  }, [onClose]);

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') handleClose(); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleClose]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (name === 'title' && error) setError('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required');
      titleRef.current?.focus();
      return;
    }
    onSubmit({
      title:       form.title.trim(),
      description: form.description.trim(),
      priority:    form.priority,
      type:        form.type,
      date:        form.type === 'task' ? toDateKey(date) : null,
      time:        form.type === 'task' ? form.time : '',
      reminder:    form.type === 'task' && form.time && form.reminder !== '' ? Number(form.reminder) : null,
    });
    handleClose();
  }

  const isHabit = form.type === 'habit';

  return (
    <div
      className={`modal-backdrop ${closing ? 'modal-backdrop--out' : ''}`}
      onClick={e => e.target === e.currentTarget && handleClose()}
    >
      <div className={`modal ${closing ? 'modal--out' : ''}`} role="dialog" aria-modal="true">

        <div className="modal-header">
          <div>
            <h2 className="modal-title">New {isHabit ? 'habit' : 'task'}</h2>
            <p className="modal-date">
              {isHabit ? 'Appears on every day' : formatDayHeading(date)}
            </p>
          </div>
          <button className="modal-close" onClick={handleClose} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 2L14 14M14 2L2 14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>

          {/* Type toggle */}
          <div className="field">
            <label className="field-label">Type</label>
            <div className="type-toggle">
              <label className={`type-option ${form.type === 'task' ? 'type-option--active' : ''}`}>
                <input type="radio" name="type" value="task" checked={form.type === 'task'} onChange={handleChange}/>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <rect x="1.5" y="1.5" width="11" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.4"/>
                  <path d="M4 7l2 2 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Task
                <span className="type-hint">Single day</span>
              </label>
              <label className={`type-option type-option--habit ${form.type === 'habit' ? 'type-option--active type-option--habit-active' : ''}`}>
                <input type="radio" name="type" value="habit" checked={form.type === 'habit'} onChange={handleChange}/>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 1.5C4 1.5 1.5 4 1.5 7S4 12.5 7 12.5 12.5 10 12.5 7 10 1.5 7 1.5z" stroke="currentColor" strokeWidth="1.4"/>
                  <path d="M7 4v3l2 1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
                Habit
                <span className="type-hint">Every day</span>
              </label>
            </div>
          </div>

          {/* Title */}
          <div className="field">
            <label className="field-label" htmlFor="task-title">Title</label>
            <input
              ref={titleRef}
              id="task-title"
              name="title"
              type="text"
              className={`field-input ${error ? 'field-input--error' : ''}`}
              placeholder={isHabit ? 'e.g. Morning run, Read 20 pages…' : 'What needs doing?'}
              value={form.title}
              onChange={handleChange}
              maxLength={120}
              autoComplete="off"
            />
            {error && <span className="field-error">{error}</span>}
          </div>

          {/* Description */}
          <div className="field">
            <label className="field-label" htmlFor="task-desc">
              Description <span className="field-optional">optional</span>
            </label>
            <textarea
              id="task-desc"
              name="description"
              className="field-input field-textarea"
              placeholder="Any extra details…"
              value={form.description}
              onChange={handleChange}
              rows={3}
              maxLength={400}
            />
          </div>

          {/* Time + reminder (tasks only) */}
          {!isHabit && (
            <div className="field-row">
              <div className="field">
                <label className="field-label" htmlFor="task-time">
                  Time <span className="field-optional">optional</span>
                </label>
                <input
                  id="task-time"
                  name="time"
                  type="time"
                  className="field-input"
                  value={form.time}
                  onChange={handleChange}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="task-reminder">Reminder</label>
                <select
                  id="task-reminder"
                  name="reminder"
                  className="field-input field-select"
                  value={form.time ? form.reminder : ''}
                  onChange={handleChange}
                  disabled={!form.time}
                  title={form.time ? '' : 'Set a time to enable reminders'}
                >
                  {REMINDER_OPTIONS.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Priority */}
          <div className="field">
            <label className="field-label">Priority</label>
            <div className="priority-group">
              {PRIORITIES.map(p => (
                <label key={p.value} className={`priority-option priority-option--${p.value} ${form.priority === p.value ? 'priority-option--active' : ''}`}>
                  <input type="radio" name="priority" value={p.value} checked={form.priority === p.value} onChange={handleChange}/>
                  {p.label}
                </label>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="modal-actions">
            <button type="button" className="btn btn--ghost" onClick={handleClose}>Cancel</button>
            <button type="submit" className={`btn ${isHabit ? 'btn--habit' : 'btn--primary'}`}>
              Add {isHabit ? 'habit' : 'task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
