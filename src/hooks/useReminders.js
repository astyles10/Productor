import { useEffect, useRef } from 'react';
import { toDateKey, isHabitActiveOn, combineDateTime, formatTime12 } from '../utils/dateUtils';

// Hour of day (local, 24h) from which the "start of day" summary may fire.
// It fires once per day: the first time the app is open at/after this hour.
export const DIGEST_HOUR = 7;
const DIGEST_KEY   = 'productor-last-digest';
const CHECK_MS     = 30 * 1000;
const STALE_MS     = 24 * 60 * 60 * 1000; // don't fire reminders for tasks more than a day overdue

function readDigestDate() {
  try { return localStorage.getItem(DIGEST_KEY); } catch { return null; }
}
function writeDigestDate(dateStr) {
  try { localStorage.setItem(DIGEST_KEY, dateStr); } catch { /* ignore */ }
}

function listTitles(items, max = 4) {
  const titles = items.slice(0, max).map(t => `• ${t.time ? formatTime12(t.time) + ' ' : ''}${t.title}`);
  if (items.length > max) titles.push(`…and ${items.length - max} more`);
  return titles.join('\n');
}

function describeDue(due, now) {
  const mins = Math.round((due - now) / 60000);
  const at = formatTime12(toTimeKey(due));
  if (mins > 0) {
    const rel = mins >= 1440 ? `${Math.round(mins / 1440)} day(s)`
      : mins >= 60 ? `${Math.round(mins / 60)} h`
      : `${mins} min`;
    return `Due at ${at} (in ${rel})`;
  }
  if (mins === 0) return `Due now (${at})`;
  return `Was due at ${at}`;
}

function toTimeKey(date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

// Background checker: runs every 30s while the app is open (and when the tab
// becomes visible again) and fires:
//  1. a once-a-day summary of today's open tasks + habits
//  2. reminders for tasks that have a time and a reminder offset
export function useReminders(tasks, { notify, updateTask }) {
  const tasksRef = useRef(tasks);
  const firedRef = useRef(new Set()); // guards against double-firing before state updates land

  useEffect(() => { tasksRef.current = tasks; }, [tasks]);

  useEffect(() => {
    function check() {
      const now   = new Date();
      const today = toDateKey(now);
      const list  = tasksRef.current;

      // 1. Start-of-day summary
      const digestKey = `digest:${today}`;
      if (now.getHours() >= DIGEST_HOUR && readDigestDate() !== today && !firedRef.current.has(digestKey)) {
        firedRef.current.add(digestKey);
        writeDigestDate(today);
        const openTasks  = list.filter(t => t.type !== 'habit' && t.date === today && !t.completed);
        const openHabits = list.filter(t => t.type === 'habit' && isHabitActiveOn(t, today) && !t.habitCompletions?.[today]);
        if (openTasks.length + openHabits.length > 0) {
          const parts = [];
          if (openTasks.length)  parts.push(`${openTasks.length} task${openTasks.length !== 1 ? 's' : ''}`);
          if (openHabits.length) parts.push(`${openHabits.length} daily habit${openHabits.length !== 1 ? 's' : ''}`);
          notify(`Today: ${parts.join(' and ')} to do`, listTitles([...openTasks, ...openHabits]), { tag: digestKey });
        }
      }

      // 2. Per-task reminders
      for (const t of list) {
        if (t.type === 'habit' || t.completed || !t.date || !t.time) continue;
        if (t.reminder === null || t.reminder === undefined) continue;
        const key = `${t.date}T${t.time}|${t.reminder}`;
        if (t.remindedFor === key || firedRef.current.has(`${t.id}:${key}`)) continue;

        const due     = combineDateTime(t.date, t.time);
        const trigger = new Date(due.getTime() - t.reminder * 60000);
        if (now < trigger) continue;

        firedRef.current.add(`${t.id}:${key}`);
        updateTask(t.id, { remindedFor: key });
        if (now - due > STALE_MS) continue; // long past — mark handled, but don't nag
        notify(`Reminder: ${t.title}`, describeDue(due, now), { tag: `task:${t.id}` });
      }
    }

    function onVisible() { if (document.visibilityState === 'visible') check(); }

    check();
    const id = setInterval(check, CHECK_MS);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [notify, updateTask]);
}
