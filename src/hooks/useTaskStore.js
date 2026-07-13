import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'task-calendar-tasks';

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveToStorage(tasks) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); } catch {}
}

export function useTaskStore() {
  const [tasks, setTasks] = useState(() => loadFromStorage());

  useEffect(() => { saveToStorage(tasks); }, [tasks]);

  // Add a task — type: 'task' (date-bound) | 'habit' (appears on every day)
  const addTask = useCallback(({ title, description = '', date, priority = 'medium', type = 'task' }) => {
    if (!title?.trim()) return null;
    if (type === 'task' && !date) return null;
    const task = {
      id: uuidv4(),
      title: title.trim(),
      description: description.trim(),
      date: type === 'habit' ? null : date,
      priority,
      type,                 // 'task' | 'habit'
      completed: false,
      // For habits, completions are stored per-date: { 'YYYY-MM-DD': true }
      habitCompletions: type === 'habit' ? {} : undefined,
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

  // Regular date-bound tasks for a date
  const getTasksForDate = useCallback((dateStr) => {
    return tasks.filter(t => t.type !== 'habit' && t.date === dateStr);
  }, [tasks]);

  // All habits (they show on every day)
  const getHabits = useCallback(() => {
    return tasks.filter(t => t.type === 'habit');
  }, [tasks]);

  const getTaskCountByDate = useCallback(() => {
    return tasks.reduce((acc, t) => {
      if (t.type !== 'habit' && t.date) {
        acc[t.date] = (acc[t.date] || 0) + 1;
      }
      return acc;
    }, {});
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
    getTaskCountByDate,
  };
}
