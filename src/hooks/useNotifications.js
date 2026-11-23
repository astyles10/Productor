import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

const supported = typeof window !== 'undefined' && 'Notification' in window;

// Sends notifications two ways:
//  - a system (OS) notification, if the browser supports it and the user allowed it
//  - an in-app toast, so the message is still seen if system notifications are
//    blocked/unsupported or the user was looking elsewhere
export function useNotifications() {
  const [permission, setPermission] = useState(supported ? Notification.permission : 'unsupported');
  const [toasts, setToasts] = useState([]);

  // Browsers only allow asking from a user action (click/submit), so call this from a handler.
  const requestPermission = useCallback(async () => {
    if (!supported || Notification.permission !== 'default') return;
    try {
      setPermission(await Notification.requestPermission());
    } catch {
      // Older Safari uses a callback API; ignore — toasts still work.
    }
  }, []);

  const notify = useCallback((title, body, { tag } = {}) => {
    if (supported && Notification.permission === 'granted') {
      try { new Notification(title, { body, tag }); } catch { /* some mobile browsers throw */ }
    }
    setToasts(prev => [...prev, { id: uuidv4(), title, body }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return { permission, requestPermission, notify, toasts, dismissToast };
}
