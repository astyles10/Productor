import { useState } from 'react';
import { formatDayHeading, toDateKey } from '../utils/dateUtils';
import TaskItem from './TaskItem';
import PomodoroTimer from './PomodoroTimer';
import './TaskList.css';

export default function TaskList({ selectedDate, getTasksForDate, onToggle, onDelete, onAddClick }) {
  const [showDone, setShowDone] = useState(true);

  if (!selectedDate) {
    return (
      <div className="tasklist-no-date">
        <div className="tasklist-empty-state">
          <div className="empty-icon">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect x="6" y="4" width="20" height="24" rx="4" stroke="currentColor"
                strokeWidth="1.5" strokeDasharray="3 2"/>
              <path d="M11 12h10M11 17h7" stroke="currentColor" strokeWidth="1.5"
                strokeLinecap="round"/>
            </svg>
          </div>
          <p className="empty-title">No day selected</p>
          <p className="empty-sub">Pick a day on the calendar to see its tasks</p>
        </div>
        <PomodoroTimer />
      </div>
    );
  }

  const allTasks  = getTasksForDate(toDateKey(selectedDate));
  const pending   = allTasks.filter(t => !t.completed);
  const completed = allTasks.filter(t =>  t.completed);
  const visible   = showDone ? allTasks : pending;

  return (
    <div className="tasklist">
      <div className="tasklist-header">
        <div>
          <h3 className="tasklist-date">{formatDayHeading(selectedDate)}</h3>
          <p className="tasklist-meta">
            {pending.length > 0
              ? `${pending.length} remaining · ${completed.length} done`
              : allTasks.length > 0
                ? 'All done!'
                : 'No tasks yet'}
          </p>
        </div>
        {completed.length > 0 && (
          <button className="toggle-done-btn" onClick={() => setShowDone(v => !v)}>
            {showDone ? 'Hide done' : `Show done (${completed.length})`}
          </button>
        )}
      </div>

      {allTasks.length > 0 && (
        <div className="tasklist-progress">
          <div
            className="progress-bar"
            style={{ width: `${allTasks.length ? (completed.length / allTasks.length) * 100 : 0}%` }}
          />
        </div>
      )}

      <div className="tasklist-items">
        {visible.length === 0 && (
          <div className="tasklist-all-done">
            <span>✦</span> All tasks complete
          </div>
        )}
        {visible.map(task => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={onToggle}
            onDelete={onDelete}
          />
        ))}
      </div>

      <button className="add-task-btn" onClick={() => onAddClick(selectedDate)}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
        </svg>
        Add task
      </button>

      <PomodoroTimer />
    </div>
  );
}
