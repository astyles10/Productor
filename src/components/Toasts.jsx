import './Toasts.css';

// In-app notification stack (bottom-right). Shown alongside system
// notifications, and on its own when those are blocked or unsupported.
export default function Toasts({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} className="toast">
          <div className="toast-body">
            <span className="toast-title">{t.title}</span>
            {t.body && <span className="toast-text">{t.body}</span>}
          </div>
          <button className="toast-close" onClick={() => onDismiss(t.id)} aria-label="Dismiss">
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
              <path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
