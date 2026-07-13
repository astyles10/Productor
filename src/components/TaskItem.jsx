import './TaskItem.css';

const PRIORITY_LABELS = { low: 'Low', medium: 'Med', high: 'High' };

export default function TaskItem({ task, onToggle, onDelete }) {
  return (
    <div className={`task-item ${task.completed ? 'task-item--done' : ''} priority--${task.priority}`}>
      <button
        className="task-checkbox"
        onClick={() => onToggle(task.id)}
        aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
      >
        <span className="checkbox-ring">
          {task.completed && (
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
      </div>

      <span className={`priority-badge priority-badge--${task.priority}`}>
        {PRIORITY_LABELS[task.priority] ?? task.priority}
      </span>

      <button
        className="task-delete"
        onClick={() => onDelete(task.id)}
        aria-label="Delete task"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="1.5"
            strokeLinecap="round"/>
        </svg>
      </button>
    </div>
  );
}
