import { useState, useEffect, useRef, useCallback } from 'react';

export function useTimer() {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isRunning,   setIsRunning]   = useState(false);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const intervalRef = useRef(null);

  // Clear interval on unmount
  useEffect(() => () => clearInterval(intervalRef.current), []);

  useEffect(() => {
    if (isRunning && secondsLeft > 0) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            // Browser notification if permitted
            if (Notification.permission === 'granted') {
              new Notification('Taskday', { body: 'Pomodoro timer complete! Take a break.' });
            }
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, secondsLeft]);

  const set = useCallback((minutes) => {
    const secs = Math.max(1, Math.round(minutes)) * 60;
    clearInterval(intervalRef.current);
    setSecondsLeft(secs);
    setTotalSeconds(secs);
    setIsRunning(false);
  }, []);

  const start  = useCallback(() => { if (secondsLeft > 0) setIsRunning(true);  }, [secondsLeft]);
  const pause  = useCallback(() => setIsRunning(false), []);
  const reset  = useCallback(() => { setIsRunning(false); setSecondsLeft(totalSeconds); }, [totalSeconds]);

  const progress = totalSeconds > 0 ? 1 - secondsLeft / totalSeconds : 0;

  return { secondsLeft, isRunning, progress, totalSeconds, set, start, pause, reset };
}
