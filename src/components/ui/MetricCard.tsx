import type { ReactNode } from 'react';
import { cn } from '../../lib/format';

type Accent = 'navy' | 'emerald' | 'gold' | 'rose' | 'sky';

const accents: Record<Accent, { icon: string; bar: string }> = {
  navy: { icon: 'bg-navy-900 text-gold-300', bar: 'bg-navy-600' },
  emerald: { icon: 'bg-emerald-100 text-emerald-700', bar: 'bg-emerald-500' },
  gold: { icon: 'bg-gold-100 text-gold-700', bar: 'bg-gold-400' },
  rose: { icon: 'bg-rose-100 text-rose-600', bar: 'bg-rose-500' },
  sky: { icon: 'bg-sky-100 text-sky-700', bar: 'bg-sky-500' },
};

interface MetricCardProps {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  accent?: Accent;
  footnote?: ReactNode;
  progress?: number; // 0–100
  onClick?: () => void;
}

export function MetricCard({ label, value, icon, accent = 'navy', footnote, progress, onClick }: MetricCardProps) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      onClick={onClick}
      className={cn(
        'rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-sm shadow-slate-900/[0.03]',
        onClick && 'transition-all hover:-translate-y-0.5 hover:shadow-md',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-navy-950">{value}</p>
        </div>
        <div className={cn('grid size-11 place-items-center rounded-2xl', accents[accent].icon)}>{icon}</div>
      </div>
      {progress !== undefined && <ProgressBar value={progress} className="mt-4" barClassName={accents[accent].bar} />}
      {footnote && <div className="mt-3 text-xs text-slate-500">{footnote}</div>}
    </Tag>
  );
}

export function ProgressBar({ value, className, barClassName = 'bg-emerald-500' }: { value: number; className?: string; barClassName?: string }) {
  return (
    <div className={cn('h-2 overflow-hidden rounded-full bg-slate-100', className)} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn('h-full rounded-full transition-all duration-700', barClassName)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}
