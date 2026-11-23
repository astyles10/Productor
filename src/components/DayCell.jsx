import { isSameMonth, isToday, toDateKey, formatTime12 } from '../utils/dateUtils';
import './DayCell.css';

const MAX_DOTS   = 8; // beyond this, show "+N"
const MAX_TITLES = 2; // task titles shown inside the cell

export default function DayCell({ date, currentMonth, isSelected, tasks, habits, onToggleHabit, onClick }) {
  const inMonth = isSameMonth(date, currentMonth);
  const today   = isToday(date);
  const dateStr = toDateKey(date);
  const hasTask = tasks.length > 0;

  const classes = [
    'day-cell',
    !inMonth   && 'out-of-month',
    today      && 'today',
    isSelected && 'selected',
    hasTask    && 'has-tasks',
  ].filter(Boolean).join(' ');

  const dots      = tasks.slice(0, MAX_DOTS);
  const extraDots = tasks.length - dots.length;
  const titles    = tasks.slice(0, MAX_TITLES);
  const moreTitles = tasks.length - titles.length;

  // The cell is a div with role="button" (not a <button>) because it contains
  // the habit checkbox buttons, and buttons can't be nested inside buttons.
  return (
    <div
      className={classes}
      role="button"
      tabIndex={inMonth ? 0 : -1}
      onClick={() => onClick(date)}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(date); } }}
      aria-label={`${date.toDateString()}, ${tasks.length} task${tasks.length !== 1 ? 's' : ''}`}
    >
      <span className="day-number">{date.getDate()}</span>

      {hasTask && (
        <div className="dot-row">
          {dots.map(t => (
            <span
              key={t.id}
              className={`dot dot--${t.priority} ${t.completed ? 'dot--done' : ''}`}
              title={`${t.title}${t.completed ? ' (done)' : ''}`}
            />
          ))}
          {extraDots > 0 && <span className="dot-count">+{extraDots}</span>}
        </div>
      )}

      {hasTask && (
        <ul className="cell-titles">
          {titles.map(t => (
            <li key={t.id} className={`cell-title cell-title--${t.priority} ${t.completed ? 'cell-title--done' : ''}`}>
              {t.time && <span className="cell-time">{formatTime12(t.time).replace(':00', '').replace(' ', '').toLowerCase()}</span>}
              {t.title}
            </li>
          ))}
          {moreTitles > 0 && <li className="cell-title cell-title--more">+{moreTitles} more</li>}
        </ul>
      )}

      {habits.length > 0 && (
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
                  <span className="habit-tooltip-status">{done ? '✓ Done' : 'Not done yet'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
