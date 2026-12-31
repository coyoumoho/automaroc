import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../store/AppStore';

export function Toasts() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="no-print pointer-events-none fixed bottom-5 start-5 z-[90] flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="animate-toast pointer-events-auto flex items-center gap-3 rounded-2xl bg-navy-deep/95 px-4 py-3 text-sm font-bold text-white shadow-lift backdrop-blur dark:bg-navy-light/95"
        >
          {toast.type === 'success' ? (
            <CheckCircle2 size={18} className="shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle size={18} className="shrink-0 text-red-400" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="ms-2 text-white/60 transition hover:text-white"
            aria-label="Dismiss"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
