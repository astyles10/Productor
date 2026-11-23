import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { isHabitActiveOn } from '../utils/dateUtils';

const STORAGE_KEY = 'task-calendar-tasks';

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveToStorage(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    // Storage full or disabled (e.g. private mode) — keep working in memory.
    console.warn('Could not save tasks to localStorage', err);
  }
}

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

// Timed tasks first (earliest first), then untimed tasks by priority.
export function sortTasks(a, b) {
  if (a.time && b.time) return a.time.localeCompare(b.time);
  if (a.time) return -1;
  if (b.time) return 1;
  return (PRIORITY_ORDER[a.priority] ?? 1) - (PRIORITY_ORDER[b.priority] ?? 1);
}

export function useTaskStore() {
  const [tasks, setTasks] = useState(() => loadFromStorage());

  useEffect(() => { saveToStorage(tasks); }, [tasks]);

  // Add a task — type: 'task' (date-bound) | 'habit' (appears on every day from creation on)
  // time:     'HH:mm' or '' (tasks only)
  // reminder: minutes before `time` to notify, or null for no reminder (tasks only)
  const addTask = useCallback(({
    title, description = '', date, priority = 'medium', type = 'task', time = '', reminder = null,
  }) => {
    if (!title?.trim()) return null;
    if (type === 'task' && !date) return null;
    const isHabit = type === 'habit';
    const task = {
      id: uuidv4(),
      title: title.trim(),
      description: description.trim(),
      date: isHabit ? null : date,
      time: isHabit ? '' : time,
      reminder: isHabit || !time ? null : reminder,
      remindedFor: null,    // set once the reminder notification has fired
      priority,
      type,                 // 'task' | 'habit'
      completed: false,
      // For habits, completions are stored per-date: { 'YYYY-MM-DD': true }
      habitCompletions: isHabit ? {} : undefined,
      createdAt: new Date().toISOString(),
    };
    setTasks(prev => [...prev, task]);
    return task;
  }, []);

  const toggleComplete = useCallback((id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  }, []);

  // Toggle a habit's completion for a specific date
  const toggleHabitForDate = useCallback((id, dateStr) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== id || t.type !== 'habit') return t;
      const completions = { ...t.habitCompletions };
      if (completions[dateStr]) {
        delete completions[dateStr];
      } else {
        completions[dateStr] = true;
      }
      return { ...t, habitCompletions: completions };
    }));
  }, []);

  const updateTask = useCallback((id, changes) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...changes } : t));
  }, []);

  const deleteTask = useCallback((id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  // Regular date-bound tasks for a date, sorted for display
  const getTasksForDate = useCallback((dateStr) => {
    return tasks.filter(t => t.type !== 'habit' && t.date === dateStr).sort(sortTasks);
  }, [tasks]);

  // All habits
  const getHabits = useCallback(() => {
    return tasks.filter(t => t.type === 'habit');
  }, [tasks]);

  // Habits that apply to a given date (every day since the habit was created)
  const getHabitsForDate = useCallback((dateStr) => {
    return tasks.filter(t => t.type === 'habit' && isHabitActiveOn(t, dateStr));
  }, [tasks]);

  return {
    tasks,
    addTask,
    toggleComplete,
    toggleHabitForDate,
    updateTask,
    deleteTask,
    getTasksForDate,
    getHabits,
    getHabitsForDate,
  };
}
