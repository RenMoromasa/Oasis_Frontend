import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { cn } from '../../lib/format';
import type { DocumentStatus, PaymentStatus, ReservationStatus } from '../../types/oasis';

export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'navy' | 'gold';

const tones: Record<Tone, string> = {
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  warning: 'bg-amber-50 text-amber-700 ring-amber-600/25',
  danger: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  info: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  neutral: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  navy: 'bg-navy-50 text-navy-700 ring-navy-600/20',
  gold: 'bg-gold-50 text-gold-700 ring-gold-500/30',
};

const dots: Record<Tone, string> = {
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-rose-500',
  info: 'bg-sky-500',
  neutral: 'bg-slate-400',
  navy: 'bg-navy-500',
  gold: 'bg-gold-500',
};

interface BadgeProps {
  tone?: Tone;
  children: ReactNode;
  icon?: ReactNode;
  dot?: boolean;
  className?: string;
}

export function Badge({ tone = 'neutral', children, icon, dot, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
        tones[tone],
        className,
      )}
    >
      {dot && <span className={cn('size-1.5 rounded-full', dots[tone])} />}
      {icon}
      {children}
    </span>
  );
}

const statusMap: Record<DocumentStatus | PaymentStatus | ReservationStatus, { tone: Tone; icon: ReactNode; label?: string }> = {
  Verified: { tone: 'success', icon: <CheckCircle2 className="size-3.5" />, label: 'Complete / Verified' },
  'Pending Review': { tone: 'warning', icon: <Clock className="size-3.5" /> },
  Missing: { tone: 'danger', icon: <XCircle className="size-3.5" /> },
  Overdue: { tone: 'danger', icon: <AlertTriangle className="size-3.5" /> },
  'Pending Verification': { tone: 'warning', icon: <Clock className="size-3.5" /> },
  Rejected: { tone: 'danger', icon: <XCircle className="size-3.5" /> },
  'Payment Verified': { tone: 'info', icon: <CheckCircle2 className="size-3.5" /> },
  Confirmed: { tone: 'success', icon: <CheckCircle2 className="size-3.5" /> },
};

export function StatusBadge({ status, short }: { status: keyof typeof statusMap; short?: boolean }) {
  const s = statusMap[status];
  return (
    <Badge tone={s.tone} icon={s.icon}>
      {short ? status : (s.label ?? status)}
    </Badge>
  );
}
