import { useState, useEffect, useCallback } from 'react';
import { useTaskStore } from './hooks/useTaskStore';
import { useTimer } from './hooks/useTimer';
import { useNotifications } from './hooks/useNotifications';
import { useReminders } from './hooks/useReminders';
import { formatDuration } from './utils/dateUtils';
import CalendarView from './components/CalendarView';
import TaskList from './components/TaskList';
import TaskModal from './components/TaskModal';
import PomodoroTimer from './components/PomodoroTimer';
import Toasts from './components/Toasts';
import './App.css';

// Minimal hash-based "routing": #/ = calendar, #/timer = Pomodoro page.
// Using the URL hash means the page survives a refresh and back/forward work,
// without adding a router library.
const PAGES = { calendar: '#/', timer: '#/timer' };

function pageFromHash() {
  return window.location.hash === PAGES.timer ? 'timer' : 'calendar';
}

export default function App() {
  const store = useTaskStore();
  const { permission, requestPermission, notify, toasts, dismissToast } = useNotifications();
  const [selectedDate, setSelectedDate] = useState(null);
  const [modalDate, setModalDate]       = useState(null);
  const [page, setPage]                 = useState(pageFromHash);

  // The timer lives here (not inside PomodoroTimer) so it keeps counting
  // while you're on the calendar page.
  const onTimerComplete = useCallback(
    () => notify('Pomodoro complete', 'Time is up — take a break.', { tag: 'pomodoro' }),
    [notify],
  );
  const timer = useTimer({ onComplete: onTimerComplete });

  useReminders(store.tasks, { notify, updateTask: store.updateTask });

  useEffect(() => {
    function onHashChange() { setPage(pageFromHash()); }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const habitCount = store.getHabits().length;
  const taskCount  = store.tasks.length - habitCount;

  function handleModalSubmit(fields) {
    store.addTask(fields);
    if (fields.reminder !== null) requestPermission();
  }

  function handleDelete(id) {
    const item = store.tasks.find(t => t.id === id);
    if (item?.type === 'habit' && !window.confirm(`Delete the habit "${item.title}" from every day?`)) return;
    store.deleteTask(id);
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-left">
          <div className="app-logo">
            <span className="logo-mark" />
            <span className="logo-text">Productor</span>
          </div>
          <nav className="app-nav">
            <a href={PAGES.calendar} className={`nav-link ${page === 'calendar' ? 'nav-link--active' : ''}`}>Calendar</a>
            <a href={PAGES.timer} className={`nav-link ${page === 'timer' ? 'nav-link--active' : ''}`}>
              Focus timer
              {timer.isRunning && page !== 'timer' && (
                <span className="nav-timer">{formatDuration(timer.secondsLeft)}</span>
              )}
            </a>
          </nav>
        </div>

        <div className="app-header-right">
          {permission === 'default' && (
            <button className="notify-btn" onClick={requestPermission} title="Get reminders and a daily summary as system notifications">
              🔔 Enable notifications
            </button>
          )}
          {habitCount > 0 && (
            <span className="habit-count">
              <span className="habit-count-dot" />
              {habitCount} habit{habitCount !== 1 ? 's' : ''}
            </span>
          )}
          <span className="task-count">
            {taskCount} task{taskCount !== 1 ? 's' : ''}
          </span>
        </div>
      </header>

      {page === 'calendar' ? (
        <main className="app-main">
          <CalendarView
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            getTasksForDate={store.getTasksForDate}
            getHabitsForDate={store.getHabitsForDate}
            onToggleHabit={store.toggleHabitForDate}
          />
          <TaskList
            selectedDate={selectedDate}
            getTasksForDate={store.getTasksForDate}
            getHabitsForDate={store.getHabitsForDate}
            onToggle={store.toggleComplete}
            onToggleHabit={store.toggleHabitForDate}
            onDelete={handleDelete}
            onAddClick={setModalDate}
          />
        </main>
      ) : (
        <main className="timer-page">
          <PomodoroTimer timer={timer} onRequestNotifications={requestPermission} />
        </main>
      )}

      {modalDate && (
        <TaskModal
          date={modalDate}
          onClose={() => setModalDate(null)}
          onSubmit={handleModalSubmit}
        />
      )}

      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
