import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import { cn } from '../../lib/format';

/* ─────────────────────────────────────────────────────────────
   Shared building blocks for the Student Portal (Figma: OASIS-Wireframes)
   ───────────────────────────────────────────────────────────── */

const widths = {
  narrow: 'max-w-[768px]', // Announcements, Prospectus, Requirements (720px content)
  default: 'max-w-[1024px]', // Study Load, Grades, Records, Enrollment, Fees, Payments (976px content)
  wide: 'max-w-[1280px]', // Schedule, Calendar (1232px content)
};

interface PortalPageProps {
  title: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  action?: ReactNode;
  width?: keyof typeof widths;
  children: ReactNode;
}

/** Page frame: Fraunces title, muted subtitle, optional action button. */
export function PortalPage({ title, subtitle, badge, action, width = 'default', children }: PortalPageProps) {
  return (
    <div className={cn('mx-auto w-full px-4 py-7 sm:px-6', widths[width])}>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-xl leading-7 font-semibold text-primary">{title}</h1>
            {badge}
          </div>
          {subtitle && <p className="mt-0.5 text-sm leading-5 text-hint">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

/** White rounded surface used by every table / panel. */
export function PortalCard({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('overflow-hidden rounded-2xl border border-primary/[0.07] bg-white shadow-sm', className)} {...rest}>
      {children}
    </div>
  );
}

/** Small caps section label ("ENROLLMENT DETAILS", "PAYMENT RECORDS", …). */
export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('text-[10px] leading-[15px] font-bold tracking-[1px] text-hint uppercase', className)}>{children}</p>;
}

export function CardSection({ label, right, className }: { label: ReactNode; right?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex items-center justify-between gap-3 border-b border-primary/[0.06] px-5 py-4', className)}>
      <SectionLabel>{label}</SectionLabel>
      {right}
    </div>
  );
}

/** Outlined secondary action ("Print COR", "Export TOR", "Export"). */
export function OutlineAction({ icon, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon?: ReactNode }) {
  return (
    <button
      type="button"
      className={cn(
        'no-print inline-flex items-center gap-2 rounded-md border border-primary/[0.12] bg-white px-4 py-2 text-xs leading-4 font-semibold text-muted-foreground transition-colors hover:border-primary/25 hover:bg-chip',
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}

export type PillTone = 'blue' | 'teal' | 'emerald' | 'red' | 'purple' | 'slate' | 'amber';

const pillTones: Record<PillTone, string> = {
  blue: 'bg-blue-50 border-blue-200 text-blue-700',
  teal: 'bg-teal-50 border-teal-200 text-teal-700',
  emerald: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  red: 'bg-red-50 border-red-200 text-red-700',
  purple: 'bg-purple-50 border-purple-200 text-purple-700',
  slate: 'bg-slate-100 border-slate-200 text-slate-600',
  amber: 'bg-amber-50 border-amber-200 text-amber-700',
};

/** Rounded status pill with optional leading icon (StatusBadge in Figma). */
export function Pill({ tone, icon, children, className, bordered = true }: { tone: PillTone; icon?: ReactNode; children: ReactNode; className?: string; bordered?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] leading-[15px] font-bold whitespace-nowrap',
        bordered ? 'border' : 'border border-transparent',
        pillTones[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

/** Blue informational footer note. */
export function InfoNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex gap-3 rounded-[10px] border border-blue-100 bg-blue-50 px-4 py-3.5 text-xs leading-5 text-link', className)}>
      <Info className="mt-0.5 size-3.5 shrink-0" />
      <p>{children}</p>
    </div>
  );
}

/** Amber warning note (balance due, pending documents). */
export function WarningNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex gap-3 rounded-[10px] border border-amber-200 bg-amber-50 px-4 py-3.5 text-xs leading-5 text-amber-800', className)}>
      <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-amber-600" />
      <p>{children}</p>
    </div>
  );
}

/** Subject color bar shown at the left of subject rows and schedule cards. */
export function ColorBar({ color, className }: { color: string; className?: string }) {
  return <span className={cn('block w-1.5 shrink-0 rounded-full', className)} style={{ backgroundColor: color }} aria-hidden />;
}

/** Per-rating colors from the Figma Grades / Academic Records frames. */
export const ratingStyles: Record<'Excellent' | 'Very Good' | 'Good' | 'Satisfactory' | 'Failed', { text: string; bar: string; pill: string; scale: string; box: string }> = {
  Excellent: { text: 'text-emerald-600', bar: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-700', scale: 'bg-emerald-100 text-emerald-700', box: 'bg-emerald-50 text-emerald-700' },
  'Very Good': { text: 'text-link', bar: 'bg-link', pill: 'bg-blue-50 text-blue-700', scale: 'bg-blue-100 text-blue-700', box: 'bg-blue-50 text-blue-700' },
  Good: { text: 'text-teal-600', bar: 'bg-teal-600', pill: 'bg-teal-50 text-teal-700', scale: 'bg-teal-100 text-teal-700', box: 'bg-teal-50 text-teal-700' },
  Satisfactory: { text: 'text-amber-600', bar: 'bg-amber-500', pill: 'bg-amber-50 text-amber-700', scale: 'bg-amber-100 text-amber-700', box: 'bg-amber-50 text-amber-700' },
  Failed: { text: 'text-red-600', bar: 'bg-red-500', pill: 'bg-red-50 text-red-700', scale: 'bg-red-100 text-red-700', box: 'bg-red-50 text-red-700' },
};

/** Thin progress track under subject titles (GradeBar in Figma). */
export function GradeBar({ value, barClass, className }: { value: number; barClass: string; className?: string }) {
  return (
    <div className={cn('h-1.5 overflow-hidden rounded-full bg-chip', className)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn('h-full rounded-full', barClass)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export const TYPE_PILL = {
  Lecture: 'blue',
  Lab: 'teal',
} as const;
