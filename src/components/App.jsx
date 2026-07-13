import { useState } from 'react';
import { useTaskStore } from './hooks/useTaskStore';
import CalendarView from './components/CalendarView';
import TaskList from './components/TaskList';
import TaskModal from './components/TaskModal';
import './App.css';

export default function App() {
  const store = useTaskStore();
  const [selectedDate, setSelectedDate] = useState(null);
  const [modalDate, setModalDate]       = useState(null);

  const habits = store.getHabits();

  function handleAddClick(date) { setModalDate(date); }
  function handleModalClose()   { setModalDate(null); }
  function handleModalSubmit(fields) { store.addTask(fields); }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-logo">
          <span className="logo-mark" />
          <span className="logo-text">Taskday</span>
        </div>
        <div className="app-header-right">
          {habits.length > 0 && (
            <span className="habit-count">
              <span className="habit-count-dot" />
              {habits.length} habit{habits.length !== 1 ? 's' : ''}
            </span>
          )}
          <span className="task-count">
            {store.tasks.filter(t => t.type !== 'habit').length} task{store.tasks.filter(t => t.type !== 'habit').length !== 1 ? 's' : ''}
          </span>
        </div>
      </header>

      <main className="app-main">
        <CalendarView
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          getTasksForDate={store.getTasksForDate}
          habits={habits}
          onToggleHabit={store.toggleHabitForDate}
        />
        <TaskList
          selectedDate={selectedDate}
          getTasksForDate={store.getTasksForDate}
          onToggle={store.toggleComplete}
          onDelete={store.deleteTask}
          onAddClick={handleAddClick}
        />
      </main>

      {modalDate && (
        <TaskModal
          date={modalDate}
          onClose={handleModalClose}
          onSubmit={handleModalSubmit}
        />
      )}
    </div>
  );
}
