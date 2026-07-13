import { formatMonthYear } from '../utils/dateUtils';
import './MonthNav.css';

export default function MonthNav({ currentDate, onPrev, onNext, onToday }) {
  return (
    <div className="month-nav">
      <button className="nav-btn" onClick={onPrev} aria-label="Previous month">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.5"
            strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      <div className="nav-center">
        <h2 className="month-heading">{formatMonthYear(currentDate)}</h2>
        <button className="today-btn" onClick={onToday}>Today</button>
      </div>

      <button className="nav-btn" onClick={onNext} aria-label="Next month">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M6 4L10 8L6 12" stroke="currentColor" strokeWidth="1.5"
            strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
    </div>
  );
}
