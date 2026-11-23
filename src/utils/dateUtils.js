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

// A habit applies to every day from the day it was created onwards.
// (Habits saved before createdAt existed apply to every day.)
export function isHabitActiveOn(habit, dateStr) {
  if (!habit.createdAt) return true;
  return toDateKey(parseISO(habit.createdAt)) <= dateStr;
}

// Combine a 'YYYY-MM-DD' date key and an 'HH:mm' time into a local Date.
export function combineDateTime(dateStr, timeStr) {
  const [y, mo, d] = dateStr.split('-').map(Number);
  const [h, mi]    = timeStr.split(':').map(Number);
  return new Date(y, mo - 1, d, h, mi, 0, 0);
}

// 'HH:mm' (24h) -> e.g. '9:30 AM'
export function formatTime12(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  const suffix = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

// Reminder offsets offered in the task form (minutes before the task's time)
export const REMINDER_OPTIONS = [
  { value: '',     label: 'No reminder' },
  { value: '0',    label: 'At time of task' },
  { value: '5',    label: '5 minutes before' },
  { value: '15',   label: '15 minutes before' },
  { value: '30',   label: '30 minutes before' },
  { value: '60',   label: '1 hour before' },
  { value: '120',  label: '2 hours before' },
  { value: '1440', label: '1 day before' },
];

export function describeReminder(minutes) {
  const opt = REMINDER_OPTIONS.find(o => o.value === String(minutes));
  return opt ? opt.label : `${minutes} min before`;
}

// Seconds -> 'MM:SS' or 'HH:MM:SS'
export function formatDuration(seconds) {
  const pad = n => String(n).padStart(2, '0');
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
