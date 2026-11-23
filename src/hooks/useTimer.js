import { useState, useEffect, useRef, useCallback } from 'react';

// Countdown timer. Tracks an absolute end time so it stays accurate even when
// the browser throttles timers in background tabs.
// onComplete is called once when the countdown reaches zero.
export function useTimer({ onComplete } = {}) {
  const [secondsLeft,  setSecondsLeft]  = useState(0);
  const [isRunning,    setIsRunning]    = useState(false);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const endTimeRef    = useRef(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => { onCompleteRef.current = onComplete; }, [onComplete]);

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.round((endTimeRef.current - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) {
        clearInterval(id);
        setIsRunning(false);
        onCompleteRef.current?.();
      }
    }, 250);
    return () => clearInterval(id);
  }, [isRunning]);

  const set = useCallback((minutes) => {
    const secs = Math.max(1, Math.round(minutes)) * 60;
    setSecondsLeft(secs);
    setTotalSeconds(secs);
    setIsRunning(false);
  }, []);

  const start = useCallback(() => {
    if (secondsLeft <= 0) return;
    endTimeRef.current = Date.now() + secondsLeft * 1000;
    setIsRunning(true);
  }, [secondsLeft]);

  const pause = useCallback(() => setIsRunning(false), []);
  const reset = useCallback(() => { setIsRunning(false); setSecondsLeft(totalSeconds); }, [totalSeconds]);

  const progress = totalSeconds > 0 ? 1 - secondsLeft / totalSeconds : 0;

  return { secondsLeft, isRunning, progress, totalSeconds, set, start, pause, reset };
}
