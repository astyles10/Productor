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

  function handleAddClick(date) {
    setModalDate(date);
  }

  function handleModalSubmit(fields) {
    store.addTask(fields);
  }

  function handleModalClose() {
    setModalDate(null);
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-logo">
          <span className="logo-mark" />
          <span className="logo-text">Productor</span>
        </div>
        <span className="task-count">
          {store.tasks.length} task{store.tasks.length !== 1 ? 's' : ''}
        </span>
      </header>

      <main className="app-main">
        <CalendarView
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          getTasksForDate={store.getTasksForDate}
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
