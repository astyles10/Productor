# Productor

A browser-only task calendar: date-bound tasks, daily habits, reminders and a Pomodoro focus timer.
Built with React 19 + Vite. All data lives in the browser's `localStorage` — there is no backend.

## Running it

Requires **Node 20.19+** (Vite 8 / ESLint 10 do not run on Node 16): `nvm use 24`.

```sh
npm install
npm run dev      # dev server with hot reload (like webpack-dev-server) → http://localhost:5173
npm run build    # production bundle → dist/
npm run preview  # serve dist/ locally
npm run lint
```

Vite needs almost no config (`vite.config.js` just enables React). Unlike webpack there are no
loaders to set up — `import './Foo.css'` in a component just works.

## Layout

```
src/
  main.jsx                 entry point — renders <App/> into #root
  App.jsx                  top-level state, header/nav, page switching (#/ and #/timer)
  hooks/
    useTaskStore.js        all task/habit data + localStorage persistence
    useNotifications.js    system notifications + in-app toast fallback
    useReminders.js        30s background check: start-of-day summary + per-task reminders
    useTimer.js            Pomodoro countdown (state lives in App so it survives page switches)
  components/              CalendarView → MonthNav, DayCell; TaskList → TaskItem; TaskModal; PomodoroTimer; Toasts
  utils/dateUtils.js       date-fns wrappers, time/reminder helpers
```

## Data model (`localStorage['task-calendar-tasks']`)

| field              | notes |
|--------------------|-------|
| `type`             | `'task'` (one day) or `'habit'` (every day from `createdAt` onwards) |
| `date`             | `'YYYY-MM-DD'`, tasks only |
| `time`             | `'HH:mm'` or `''`, tasks only |
| `reminder`         | minutes before `time` to notify, or `null` |
| `remindedFor`      | set once a reminder fired, so it doesn't repeat |
| `completed`        | tasks only |
| `habitCompletions` | habits only: `{ 'YYYY-MM-DD': true }` |

## Notifications

Notifications only fire while the app is open in a tab (there is no service worker / server push).
- **Start-of-day summary**: once per day, the first time the app is open at or after `DIGEST_HOUR` (07:00, in `useReminders.js`).
- **Task reminders**: at `time − reminder` for tasks with a time.
- **Pomodoro finished.**

Each shows as a system notification if permitted (via the 🔔 header button), and always as an in-app toast.
