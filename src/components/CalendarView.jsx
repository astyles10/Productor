import { useState } from 'react';
import { addMonths, subMonths, isSameDay, buildCalendarGrid, toDateKey, WEEKDAY_HEADERS } from '../utils/dateUtils';
import MonthNav from './MonthNav';
import DayCell from './DayCell';
import './CalendarView.css';

export default function CalendarView({ selectedDate, onSelectDate, getTasksForDate, getHabitsForDate, onToggleHabit }) {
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
          const dateStr = toDateKey(date);
          return (
            <DayCell
              key={dateStr}
              date={date}
              currentMonth={currentMonth}
              isSelected={selectedDate ? isSameDay(date, selectedDate) : false}
              tasks={getTasksForDate(dateStr)}
              habits={getHabitsForDate(dateStr)}
              onToggleHabit={onToggleHabit}
              onClick={onSelectDate}
            />
          );
        })}
      </div>

      <div className="calendar-legend">
        <span className="legend-item"><span className="legend-dot legend-dot--high"   />High</span>
        <span className="legend-item"><span className="legend-dot legend-dot--medium" />Medium</span>
        <span className="legend-item"><span className="legend-dot legend-dot--low"    />Low</span>
        <span className="legend-item"><span className="legend-dot legend-dot--done"   />Done</span>
        <span className="legend-item"><span className="habit-legend-box" />Habit</span>
      </div>
    </div>
  );
}
