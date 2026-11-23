import { useState } from 'react';
import { formatDayHeading, toDateKey } from '../utils/dateUtils';
import TaskItem from './TaskItem';
import './TaskList.css';

export default function TaskList({
  selectedDate, getTasksForDate, getHabitsForDate,
  onToggle, onToggleHabit, onDelete, onAddClick,
}) {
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
      </div>
    );
  }

  const dateStr = toDateKey(selectedDate);
  const tasks   = getTasksForDate(dateStr);
  const habits  = getHabitsForDate(dateStr);
  const isHabitDone = h => !!h.habitCompletions?.[dateStr];

  const total     = tasks.length + habits.length;
  const doneCount = tasks.filter(t => t.completed).length + habits.filter(isHabitDone).length;
  const pending   = total - doneCount;

  const visibleTasks  = showDone ? tasks  : tasks.filter(t => !t.completed);
  const visibleHabits = showDone ? habits : habits.filter(h => !isHabitDone(h));

  return (
    <div className="tasklist">
      <div className="tasklist-header">
        <div>
          <h3 className="tasklist-date">{formatDayHeading(selectedDate)}</h3>
          <p className="tasklist-meta">
            {pending > 0
              ? `${pending} remaining · ${doneCount} done`
              : total > 0
                ? 'All done!'
                : 'No tasks yet'}
          </p>
        </div>
        {doneCount > 0 && (
          <button className="toggle-done-btn" onClick={() => setShowDone(v => !v)}>
            {showDone ? 'Hide done' : `Show done (${doneCount})`}
          </button>
        )}
      </div>

      {total > 0 && (
        <div className="tasklist-progress">
          <div className="progress-bar" style={{ width: `${(doneCount / total) * 100}%` }} />
        </div>
      )}

      <div className="tasklist-items">
        {total > 0 && pending === 0 && !showDone && (
          <div className="tasklist-all-done">
            <span>✦</span> All tasks complete
          </div>
        )}

        {visibleTasks.length > 0 && habits.length > 0 && (
          <h4 className="tasklist-section">Tasks</h4>
        )}
        {visibleTasks.map(task => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={onToggle}
            onDelete={onDelete}
          />
        ))}

        {visibleHabits.length > 0 && (
          <h4 className="tasklist-section tasklist-section--habit">Daily habits</h4>
        )}
        {visibleHabits.map(habit => (
          <TaskItem
            key={habit.id}
            task={habit}
            done={isHabitDone(habit)}
            onToggle={id => onToggleHabit(id, dateStr)}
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
    </div>
  );
}
