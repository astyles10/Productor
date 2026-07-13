import { isSameMonth, isToday, isSameDay } from '../utils/dateUtils';
import { toDateKey } from '../utils/dateUtils';
import './DayCell.css';

export default function DayCell({ date, currentMonth, isSelected, taskCount, completedCount, habits, onToggleHabit, onClick }) {
  const inMonth  = isSameMonth(date, currentMonth);
  const today    = isToday(date);
  const hasTask  = taskCount > 0;
  const allDone  = hasTask && completedCount === taskCount;
  const someDone = hasTask && completedCount > 0 && !allDone;
  const dateStr  = toDateKey(date);

  const classes = [
    'day-cell',
    !inMonth   && 'out-of-month',
    today      && 'today',
    isSelected && 'selected',
    hasTask    && 'has-tasks',
  ].filter(Boolean).join(' ');

  return (
    <button className={classes} onClick={() => onClick(date)} aria-label={date.toDateString()}>
      <span className="day-number">{date.getDate()}</span>

      {hasTask && (
        <div className="dot-row">
          {allDone  && <span className="dot dot--done" />}
          {someDone && <span className="dot dot--partial" />}
          {!allDone && !someDone && <span className="dot dot--pending" />}
          {taskCount > 1 && <span className="dot-count">{taskCount}</span>}
        </div>
          )}

      {habits && habits.length > 0 && (
        <div className="habit-boxes" onClick={e => e.stopPropagation()}>
          {habits.map(habit => {
            const done = !!habit.habitCompletions?.[dateStr];
            return (
              <div key={habit.id} className="habit-box-wrap">
                <button
                  className={`habit-box ${done ? 'habit-box--done' : ''}`}
                  onClick={e => { e.stopPropagation(); onToggleHabit(habit.id, dateStr); }}
                  aria-label={`${done ? 'Uncheck' : 'Check'} habit: ${habit.title}`}
                />
                <div className="habit-tooltip">
                  <span className="habit-tooltip-title">{habit.title}</span>
                  {habit.description && (
                    <span className="habit-tooltip-desc">{habit.description}</span>
                  )}
                  <span className="habit-tooltip-status">{done ? '✓ Done today' : 'Not done yet'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </button>
  );
}
