import React from 'react';
import { X, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { useMicss } from '../../state/MicssContext';

export const NotificationTray: React.FC = () => {
  const { notifications, dismissNotification } = useMicss();

  if (notifications.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-80 sm:w-96 max-w-[calc(100vw-2rem)]"
    >
      {notifications.map((n) => {
        const Icon =
          n.severity === 'success'
            ? CheckCircle2
            : n.severity === 'warning' || n.severity === 'critical'
            ? AlertTriangle
            : Info;
        const iconColor =
          n.severity === 'success'
            ? 'text-emerald-600'
            : n.severity === 'warning'
            ? 'text-amber-600'
            : n.severity === 'critical'
            ? 'text-red-600'
            : 'text-sky-600';

        return (
          <div
            key={n.id}
            className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 flex items-start gap-2.5"
          >
            <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                <span className="text-xs font-semibold text-slate-900 leading-snug">{n.title}</span>
                <span className="text-[11px] font-mono-num text-slate-400 shrink-0">{n.timestamp}</span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5 leading-snug">{n.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissNotification(n.id)}
              aria-label={`Dismiss ${n.title}`}
              className="p-0.5 text-slate-400 hover:text-slate-700 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
