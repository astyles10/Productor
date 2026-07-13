import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  addMonths,
  subMonths,
} from 'date-fns';

export { isSameDay, isSameMonth, isToday, addMonths, subMonths, parseISO };

// Format a Date to 'YYYY-MM-DD' key used for storage
export function toDateKey(date) {
  return format(date, 'yyyy-MM-dd');
}

// Build the grid of days for a calendar month view (always 6 rows x 7 cols)
export function buildCalendarGrid(currentDate) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd   = endOfMonth(currentDate);
  const gridStart  = startOfWeek(monthStart, { weekStartsOn: 1 }); // Mon
  const gridEnd    = endOfWeek(monthEnd,     { weekStartsOn: 1 });
  return eachDayOfInterval({ start: gridStart, end: gridEnd });
}

// Human-readable month + year heading
export function formatMonthYear(date) {
  return format(date, 'MMMM yyyy');
}

// Short day-of-week headers (Mon, Tue …)
export const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// e.g. "Wednesday, 14 May"
export function formatDayHeading(date) {
  return format(date, 'EEEE, d MMMM');
}
