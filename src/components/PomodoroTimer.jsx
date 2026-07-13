import { useState } from 'react';
import { useTimer } from '../hooks/useTimer';
import './PomodoroTimer.css';

const PRESET_MINUTES = [5, 10, 15, 20, 25, 30, 45, 60];

// Hours for the "hour of day" mode (formatted as 12h)
const HOURS = Array.from({ length: 24 }, (_, i) => {
  const label = i === 0 ? '12:00 AM'
    : i < 12  ? `${i}:00 AM`
    : i === 12 ? '12:00 PM'
    : `${i - 12}:00 PM`;
  return { value: i, label };
});

function pad(n) { return String(n).padStart(2, '0'); }

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return h > 0
    ? `${pad(h)}:${pad(m)}:${pad(s)}`
    : `${pad(m)}:${pad(s)}`;
}

// SVG ring progress indicator
function RingProgress({ progress, isRunning, secondsLeft }) {
  const R = 54;
  const circ = 2 * Math.PI * R;
  const dash  = circ * (1 - progress);
  const done  = secondsLeft === 0 && progress > 0;

  return (
    <div className="ring-wrap">
      <svg className="ring-svg" viewBox="0 0 120 120">
        {/* Track */}
        <circle cx="60" cy="60" r={R} className="ring-track" />
        {/* Progress arc */}
        <circle
          cx="60" cy="60" r={R}
          className={`ring-progress ${done ? 'ring-progress--done' : ''} ${isRunning ? 'ring-progress--running' : ''}`}
          strokeDasharray={circ}
          strokeDashoffset={dash}
          style={{ transition: isRunning ? 'stroke-dashoffset 1s linear' : 'stroke-dashoffset 0.3s ease' }}
        />
      </svg>
      <div className="ring-label">
        <span className="ring-time">{formatTime(secondsLeft)}</span>
        <span className="ring-sub">{done ? 'Complete!' : isRunning ? 'Running' : 'Ready'}</span>
      </div>
    </div>
  );
}

export default function PomodoroTimer() {
  const timer = useTimer();

  // Input mode: 'preset' | 'manual' | 'hour'
  const [mode, setMode]           = useState('preset');
  const [presetVal, setPresetVal] = useState('');
  const [manualVal, setManualVal] = useState('');
  const [hourVal, setHourVal]     = useState('');
  const [inputErr, setInputErr]   = useState('');

  function applyTimer(minutes) {
    if (!minutes || isNaN(minutes) || minutes <= 0) {
      setInputErr('Enter a valid duration');
      return;
    }
    if (minutes > 720) {
      setInputErr('Maximum is 720 minutes (12 h)');
      return;
    }
    setInputErr('');
    timer.set(minutes);
    // Ask for notification permission on first use
    if (Notification.permission === 'default') Notification.requestPermission();
  }

  function handlePresetChange(e) {
    const val = e.target.value;
    setPresetVal(val);
    if (val) applyTimer(Number(val));
  }

  function handleManualApply() {
    applyTimer(Number(manualVal));
  }

  function handleHourChange(e) {
    const targetHour = Number(e.target.value);
    setHourVal(e.target.value);
    // Calculate minutes from now until that hour
    const now   = new Date();
    const target = new Date();
    target.setHours(targetHour, 0, 0, 0);
    if (target <= now) target.setDate(target.getDate() + 1); // next day
    const diffMins = Math.round((target - now) / 60000);
    applyTimer(diffMins);
  }

  return (
    <div className="pomodoro">
      <div className="pomodoro-header">
        <h3 className="pomodoro-title">Pomodoro Timer</h3>
        <p className="pomodoro-sub">Focus, then rest.</p>
      </div>

      {/* Ring */}
      <RingProgress
        progress={timer.progress}
        isRunning={timer.isRunning}
        secondsLeft={timer.secondsLeft}
      />

      {/* Mode tabs */}
      <div className="mode-tabs">
        {[['preset', 'Preset'], ['manual', 'Manual'], ['hour', 'Hour of day']].map(([id, label]) => (
          <button
            key={id}
            className={`mode-tab ${mode === id ? 'mode-tab--active' : ''}`}
            onClick={() => { setMode(id); setInputErr(''); }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Input section */}
      <div className="timer-input-area">
        {mode === 'preset' && (
          <div className="input-row">
            <select
              className="timer-select"
              value={presetVal}
              onChange={handlePresetChange}
            >
              <option value="" disabled>Select duration…</option>
              {PRESET_MINUTES.map(m => (
                <option key={m} value={m}>{m} min{m === 60 ? ' (1 hr)' : ''}</option>
              ))}
            </select>
          </div>
        )}

        {mode === 'manual' && (
          <div className="input-row">
            <div className="manual-wrap">
              <input
                type="number"
                className="timer-number-input"
                placeholder="Minutes"
                min={1}
                max={720}
                value={manualVal}
                onChange={e => { setManualVal(e.target.value); setInputErr(''); }}
                onKeyDown={e => e.key === 'Enter' && handleManualApply()}
              />
              <span className="input-unit">min</span>
            </div>
            <button className="apply-btn" onClick={handleManualApply}>Set</button>
          </div>
        )}

        {mode === 'hour' && (
          <div className="input-row">
            <select
              className="timer-select"
              value={hourVal}
              onChange={handleHourChange}
            >
              <option value="" disabled>Select hour…</option>
              {HOURS.map(h => (
                <option key={h.value} value={h.value}>{h.label}</option>
              ))}
            </select>
          </div>
        )}

        {inputErr && <p className="timer-error">{inputErr}</p>}
      </div>

      {/* Controls */}
      <div className="timer-controls">
        {!timer.isRunning ? (
          <button
            className="ctrl-btn ctrl-btn--primary"
            onClick={timer.start}
            disabled={timer.secondsLeft === 0}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
              <path d="M3 2.5l9 4.5-9 4.5V2.5z"/>
            </svg>
            Start
          </button>
        ) : (
          <button className="ctrl-btn ctrl-btn--primary" onClick={timer.pause}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
              <rect x="2.5" y="2" width="3" height="10" rx="1"/>
              <rect x="8.5" y="2" width="3" height="10" rx="1"/>
            </svg>
            Pause
          </button>
        )}
        <button
          className="ctrl-btn ctrl-btn--ghost"
          onClick={timer.reset}
          disabled={timer.secondsLeft === timer.totalSeconds && !timer.isRunning}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M2 7a5 5 0 1 0 1.5-3.5L2 5.5"/>
            <path d="M2 2.5v3h3"/>
          </svg>
          Reset
        </button>
      </div>
    </div>
  );
}
