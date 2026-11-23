import { formatTime12, describeReminder } from '../utils/dateUtils';
import './TaskItem.css';

const PRIORITY_LABELS = { low: 'Low', medium: 'Med', high: 'High' };

// Renders a task or a habit. For habits, `done` is whether it was completed on
// the selected day (habits track completion per date), so it's passed in.
export default function TaskItem({ task, done = task.completed, onToggle, onDelete }) {
  const isHabit = task.type === 'habit';

  return (
    <div className={`task-item ${done ? 'task-item--done' : ''} ${isHabit ? 'task-item--habit' : `priority--${task.priority}`}`}>
      <button
        className="task-checkbox"
        onClick={() => onToggle(task.id)}
        aria-label={done ? 'Mark incomplete' : 'Mark complete'}
      >
        <span className="checkbox-ring">
          {done && (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M1.5 5L4 7.5L8.5 2.5" stroke="currentColor" strokeWidth="1.75"
                strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </span>
      </button>

      <div className="task-body">
        <span className="task-title">{task.title}</span>
        {task.description && (
          <span className="task-desc">{task.description}</span>
        )}
        {task.time && (
          <span className="task-time">
            <svg width="11" height="11" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
              <circle cx="7" cy="7" r="5.5"/>
              <path d="M7 4v3l2 1.5"/>
            </svg>
            {formatTime12(task.time)}
            {task.reminder !== null && task.reminder !== undefined && (
              <span className="task-reminder" title="Reminder">· 🔔 {describeReminder(task.reminder)}</span>
            )}
          </span>
        )}
      </div>

      {isHabit ? (
        <span className="priority-badge priority-badge--habit">Daily</span>
      ) : (
        <span className={`priority-badge priority-badge--${task.priority}`}>
          {PRIORITY_LABELS[task.priority] ?? task.priority}
        </span>
      )}

      <button
        className="task-delete"
        onClick={() => onDelete(task.id)}
        aria-label={isHabit ? 'Delete habit (all days)' : 'Delete task'}
        title={isHabit ? 'Delete habit (all days)' : 'Delete task'}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="1.5"
            strokeLinecap="round"/>
        </svg>
      </button>
    </div>
  );
}
