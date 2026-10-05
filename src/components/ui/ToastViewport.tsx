import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useOASIS } from '../../context/OASISContext';
import { cn } from '../../lib/format';
import { Tooltip } from './Tooltip';

const toneStyles = {
  success: { icon: CheckCircle2, cls: 'text-emerald-600 bg-emerald-50' },
  info: { icon: Info, cls: 'text-sky-600 bg-sky-50' },
  warning: { icon: AlertTriangle, cls: 'text-amber-600 bg-amber-50' },
  danger: { icon: XCircle, cls: 'text-rose-600 bg-rose-50' },
};

export function ToastViewport() {
  const { toasts, dismissToast } = useOASIS();
  return (
    <div className="no-print pointer-events-none fixed right-4 top-4 z-[80] flex w-[min(92vw,360px)] flex-col gap-2">
      {toasts.map((t) => {
        const { icon: Icon, cls } = toneStyles[t.tone];
        return (
          <div key={t.id} className="pointer-events-auto flex animate-slide-in-right items-start gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-lg shadow-slate-900/10">
            <div className={cn('grid size-8 shrink-0 place-items-center rounded-lg', cls)}>
              <Icon className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900">{t.title}</p>
              {t.message && <p className="mt-0.5 text-xs text-slate-500">{t.message}</p>}
            </div>
            <Tooltip content="Dismiss" side="left" labelOnly>
              <button onClick={() => dismissToast(t.id)} className="text-slate-400 hover:text-slate-700" aria-label="Dismiss">
                <X className="size-4" />
              </button>
            </Tooltip>
          </div>
        );
      })}
    </div>
  );
}
