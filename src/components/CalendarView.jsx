import { useState } from 'react';
import { addMonths, subMonths, isSameDay } from '../utils/dateUtils';
import { buildCalendarGrid, toDateKey, WEEKDAY_HEADERS } from '../utils/dateUtils';
import MonthNav from './MonthNav';
import DayCell from './DayCell';
import './CalendarView.css';

export default function CalendarView({ selectedDate, onSelectDate, getTasksForDate, habits, onToggleHabit }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const days = buildCalendarGrid(currentMonth);

  function handlePrev()  { setCurrentMonth(d => subMonths(d, 1)); }
  function handleNext()  { setCurrentMonth(d => addMonths(d, 1)); }
  function handleToday() {
    const today = new Date();
    setCurrentMonth(today);
    onSelectDate(today);
  }

  return (
    <div className="calendar-view">
      <MonthNav
        currentDate={currentMonth}
        onPrev={handlePrev}
        onNext={handleNext}
        onToday={handleToday}
      />

      <div className="weekday-headers">
        {WEEKDAY_HEADERS.map(d => (
          <span key={d} className="weekday-label">{d}</span>
        ))}
      </div>

      <div className="day-grid">
        {days.map(date => {
          const tasks     = getTasksForDate(toDateKey(date));
          const completed = tasks.filter(t => t.completed).length;
          return (
            <DayCell
              key={toDateKey(date)}
              date={date}
              currentMonth={currentMonth}
              isSelected={selectedDate ? isSameDay(date, selectedDate) : false}
              taskCount={tasks.length}
              completedCount={completed}
              habits={habits}
              onToggleHabit={onToggleHabit}
              onClick={onSelectDate}
            />
          );
        })}
      </div>

      <div className="calendar-legend">
        <span className="legend-item"><span className="dot dot--pending" />Pending</span>
        <span className="legend-item"><span className="dot dot--partial" />In progress</span>
        <span className="legend-item"><span className="dot dot--done"    />All done</span>
        <span className="legend-item"><span className="habit-legend-box" />Habit</span>
      </div>
    </div>
  );
}
